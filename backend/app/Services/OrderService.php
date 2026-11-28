<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Database;
use Craftora\Enums\OrderStatus;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\AuthorizationException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\InventoryMovementRepository;
use Craftora\Repositories\OrderDetailRepository;
use Craftora\Repositories\OrderRepository;
use Craftora\Repositories\OrderStatusHistoryRepository;
use Craftora\Repositories\PaymentAdjustmentRepository;
use Craftora\Repositories\PaymentRepository;
use Craftora\Repositories\ProductRepository;
use PDO;

class OrderService
{
    private OrderRepository $orderRepo;
    private OrderDetailRepository $orderDetailRepo;
    private PaymentRepository $paymentRepo;
    private PaymentAdjustmentRepository $adjustmentRepo;
    private OrderStatusHistoryRepository $historyRepo;
    private ProductRepository $productRepo;
    private InventoryMovementRepository $inventoryRepo;
    private AuditLogRepository $auditRepo;

    public function __construct(
        OrderRepository $orderRepo,
        OrderDetailRepository $orderDetailRepo,
        PaymentRepository $paymentRepo,
        PaymentAdjustmentRepository $adjustmentRepo,
        OrderStatusHistoryRepository $historyRepo,
        ProductRepository $productRepo,
        InventoryMovementRepository $inventoryRepo,
        AuditLogRepository $auditRepo
    ) {
        $this->orderRepo = $orderRepo;
        $this->orderDetailRepo = $orderDetailRepo;
        $this->paymentRepo = $paymentRepo;
        $this->adjustmentRepo = $adjustmentRepo;
        $this->historyRepo = $historyRepo;
        $this->productRepo = $productRepo;
        $this->inventoryRepo = $inventoryRepo;
        $this->auditRepo = $auditRepo;
    }

    public function getCustomerOrders(int $userId, int $page = 1, int $limit = 20): array
    {
        return $this->orderRepo->listCustomerOrders($userId, $page, $limit);
    }

    public function getCustomerOrder(int $orderId, int $userId): array
    {
        $order = $this->orderRepo->findById($orderId);
        if (!$order || (int) $order['user_id'] !== $userId) {
            throw new NotFoundException("Order #{$orderId} not found.");
        }

        $order['items'] = $this->orderDetailRepo->findByOrderId($orderId);
        $order['payment'] = $this->paymentRepo->findByOrderId($orderId);
        $order['history'] = $this->historyRepo->findByOrderId($orderId);

        return $order;
    }

    public function getSellerOrder(int $orderId, int $sellerId): array
    {
        $order = $this->orderRepo->findById($orderId);
        if (!$order) {
            throw new NotFoundException("Order #{$orderId} not found.");
        }

        $sellerItems = $this->orderDetailRepo->findByOrderIdAndSeller($orderId, $sellerId);
        if (empty($sellerItems)) {
            throw new AuthorizationException("You do not have any items in this order.");
        }

        $sellerSubtotal = 0.0;
        foreach ($sellerItems as $item) {
            $sellerSubtotal += (float) $item['subtotal'];
        }

        return [
            'id' => (int) $order['id'],
            'orderNumber' => $order['order_number'],
            'orderStatus' => $order['order_status'],
            'paymentMethod' => $order['payment_method'],
            'paymentStatus' => $order['payment_status'],
            'createdAt' => $order['created_at'],
            'deliveryAddress' => [
                'fullName' => $order['delivery_address_snapshot']['fullName'] ?? '',
                'city' => $order['delivery_address_snapshot']['city'] ?? '',
                'state' => $order['delivery_address_snapshot']['state'] ?? '',
                'postalCode' => $order['delivery_address_snapshot']['postalCode'] ?? '',
            ],
            'sellerSubtotal' => number_format($sellerSubtotal, 2, '.', ''),
            'items' => $sellerItems,
        ];
    }

    public function getOrderHistory(int $orderId, int $userId, string $role): array
    {
        $order = $this->orderRepo->findById($orderId);
        if (!$order) {
            throw new NotFoundException("Order not found.");
        }

        if ($role === 'CUSTOMER' && (int) $order['user_id'] !== $userId) {
            throw new AuthorizationException("Access forbidden.");
        }

        if ($role === 'SELLER') {
            $items = $this->orderDetailRepo->findByOrderIdAndSeller($orderId, $userId);
            if (empty($items)) {
                throw new AuthorizationException("Access forbidden.");
            }
        }

        return $this->historyRepo->findByOrderId($orderId);
    }

    public function updateSellerOrderItemStatus(int $orderId, int $detailId, int $sellerId, string $newStatus): array
    {
        $detail = $this->orderDetailRepo->findById($detailId);
        if (!$detail || (int) $detail['order_id'] !== $orderId) {
            throw new NotFoundException("Order item not found.");
        }

        if ((int) $detail['seller_id'] !== $sellerId) {
            throw new AuthorizationException("You do not own this order item.");
        }

        $this->enforceStatusTransition($detail['fulfillment_status'], $newStatus);

        Database::transaction(function (PDO $pdo) use ($orderId, $detail, $newStatus, $sellerId) {
            $prevStatus = $detail['fulfillment_status'];

            // If cancelled by seller, restore inventory
            if ($newStatus === 'CANCELLED' && $prevStatus !== 'CANCELLED') {
                $this->restoreItemInventory((int) $detail['product_id'], (int) $detail['quantity'], (int) $detail['id'], $sellerId, $pdo);
            }

            $this->orderDetailRepo->updateFulfillmentStatus((int) $detail['id'], $newStatus, 'Updated by seller', $pdo);

            $this->historyRepo->record(
                $orderId,
                (int) $detail['id'],
                $prevStatus,
                $newStatus,
                $sellerId,
                "Status updated by artisan to {$newStatus}",
                $pdo
            );

            // Re-evaluate and update parent order status
            $this->syncMasterOrderStatus($orderId, $pdo);
        });

        $this->auditRepo->record($sellerId, 'ORDER_ITEM_FULFILLMENT_UPDATED', 'order_details', $detailId, [
            'previous' => $detail['fulfillment_status'],
            'new' => $newStatus,
        ]);

        return $this->getSellerOrder($orderId, $sellerId);
    }

    public function cancelCustomerOrder(int $orderId, int $userId, ?string $reason = null, ?array $itemIds = null): array
    {
        $order = $this->orderRepo->findById($orderId);
        if (!$order || (int) $order['user_id'] !== $userId) {
            throw new NotFoundException("Order not found.");
        }

        if (in_array($order['order_status'], ['DELIVERED', 'CANCELLED'], true)) {
            throw new AppException("This order cannot be cancelled because it is already {$order['order_status']}.", 'ORDER_CANNOT_BE_CANCELLED', 422);
        }

        $items = $this->orderDetailRepo->findByOrderId($orderId);
        $cancellableItems = [];

        foreach ($items as $item) {
            if ($itemIds !== null && !empty($itemIds)) {
                if (!in_array((int)$item['id'], array_map('intval', $itemIds), true)) {
                    continue;
                }
            }
            if (in_array($item['fulfillment_status'], ['PENDING', 'CONFIRMED'], true)) {
                $cancellableItems[] = $item;
            }
        }

        if (empty($cancellableItems)) {
            throw new AppException('None of the items in this order are currently eligible for cancellation (already processed or shipped).', 'NO_ELIGIBLE_ITEMS', 422);
        }

        $reason = $reason ?? 'Cancelled by customer';

        Database::transaction(function (PDO $pdo) use ($order, $cancellableItems, $reason, $userId) {
            $totalRefundAmount = 0.0;

            foreach ($cancellableItems as $item) {
                // Restore inventory
                $this->restoreItemInventory((int) $item['product_id'], (int) $item['quantity'], (int) $item['id'], $userId, $pdo);

                // Update item status
                $this->orderDetailRepo->updateFulfillmentStatus((int) $item['id'], 'CANCELLED', $reason, $pdo);

                $totalRefundAmount += (float) $item['subtotal'];

                $this->historyRepo->record(
                    (int) $order['id'],
                    (int) $item['id'],
                    $item['fulfillment_status'],
                    'CANCELLED',
                    $userId,
                    $reason,
                    $pdo
                );
            }

            // Sync master order status
            $this->syncMasterOrderStatus((int) $order['id'], $pdo);

            // Handle simulated payment refund if order was paid
            $payment = $this->paymentRepo->findByOrderId((int) $order['id'], $pdo);
            if ($payment && $payment['status'] === 'PAID') {
                $ref = sprintf('REF-%s-%06d', date('Ymd'), random_int(100000, 999999));
                $this->adjustmentRepo->create([
                    'payment_id' => (int) $payment['id'],
                    'order_detail_id' => null,
                    'adjustment_type' => 'REFUND',
                    'amount' => $totalRefundAmount,
                    'reason' => 'Simulated refund on customer order cancellation',
                    'reference' => $ref,
                    'created_by' => $userId,
                ], $pdo);

                $newPaymentStatus = ($totalRefundAmount >= (float) $payment['amount']) ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
                $this->paymentRepo->updateStatus((int) $payment['id'], $newPaymentStatus, null, $pdo);
                $this->orderRepo->updatePaymentStatus((int) $order['id'], $newPaymentStatus, $pdo);
            }
        });

        $this->auditRepo->record($userId, 'ORDER_CANCELLED_BY_CUSTOMER', 'orders', $orderId, [
            'reason' => $reason,
            'items_cancelled_count' => count($cancellableItems),
        ]);

        return $this->getCustomerOrder($orderId, $userId);
    }

    public function adminUpdateOrderItemStatus(int $orderId, int $detailId, int $adminId, string $newStatus, ?string $remarks = null): array
    {
        $detail = $this->orderDetailRepo->findById($detailId);
        if (!$detail || (int) $detail['order_id'] !== $orderId) {
            throw new NotFoundException("Order item not found.");
        }

        $this->enforceStatusTransition($detail['fulfillment_status'], $newStatus);

        Database::transaction(function (PDO $pdo) use ($orderId, $detail, $newStatus, $adminId, $remarks) {
            $prevStatus = $detail['fulfillment_status'];

            if ($newStatus === 'CANCELLED' && $prevStatus !== 'CANCELLED') {
                $this->restoreItemInventory((int) $detail['product_id'], (int) $detail['quantity'], (int) $detail['id'], $adminId, $pdo);
            }

            $this->orderDetailRepo->updateFulfillmentStatus((int) $detail['id'], $newStatus, $remarks, $pdo);

            $this->historyRepo->record(
                $orderId,
                (int) $detail['id'],
                $prevStatus,
                $newStatus,
                $adminId,
                $remarks ?? "Admin status change to {$newStatus}",
                $pdo
            );

            $this->syncMasterOrderStatus($orderId, $pdo);
        });

        $this->auditRepo->record($adminId, 'ADMIN_ORDER_ITEM_STATUS_OVERRIDE', 'order_details', $detailId, [
            'previous' => $detail['fulfillment_status'],
            'new' => $newStatus,
        ]);

        return $this->orderRepo->findById($orderId);
    }

    public function adminCancelOrder(int $orderId, int $adminId, string $reason): array
    {
        $order = $this->orderRepo->findById($orderId);
        if (!$order) {
            throw new NotFoundException("Order not found.");
        }

        if ($order['order_status'] === 'CANCELLED') {
            throw new AppException('Order is already cancelled.', 'ALREADY_CANCELLED', 422);
        }

        $items = $this->orderDetailRepo->findByOrderId($orderId);

        Database::transaction(function (PDO $pdo) use ($order, $items, $reason, $adminId) {
            foreach ($items as $item) {
                if ($item['fulfillment_status'] !== 'CANCELLED' && $item['fulfillment_status'] !== 'DELIVERED') {
                    $this->restoreItemInventory((int) $item['product_id'], (int) $item['quantity'], (int) $item['id'], $adminId, $pdo);
                    $this->orderDetailRepo->updateFulfillmentStatus((int) $item['id'], 'CANCELLED', $reason, $pdo);
                    $this->historyRepo->record(
                        (int) $order['id'],
                        (int) $item['id'],
                        $item['fulfillment_status'],
                        'CANCELLED',
                        $adminId,
                        "Admin cancelled: {$reason}",
                        $pdo
                    );
                }
            }

            $this->syncMasterOrderStatus((int) $order['id'], $pdo);

            // Handle refund if paid
            $payment = $this->paymentRepo->findByOrderId((int) $order['id'], $pdo);
            if ($payment && $payment['status'] === 'PAID') {
                $ref = sprintf('REF-ADM-%06d', random_int(100000, 999999));
                $this->adjustmentRepo->create([
                    'payment_id' => (int) $payment['id'],
                    'adjustment_type' => 'REFUND',
                    'amount' => (float) $payment['amount'],
                    'reason' => "Administrative order cancellation: {$reason}",
                    'reference' => $ref,
                    'created_by' => $adminId,
                ], $pdo);

                $this->paymentRepo->updateStatus((int) $payment['id'], 'REFUNDED', null, $pdo);
                $this->orderRepo->updatePaymentStatus((int) $order['id'], 'REFUNDED', $pdo);
            }
        });

        $this->auditRepo->record($adminId, 'ADMIN_ORDER_CANCELLED', 'orders', $orderId, ['reason' => $reason]);

        return $this->orderRepo->findById($orderId);
    }

    private function restoreItemInventory(int $productId, int $quantity, int $orderDetailId, int $actorId, PDO $pdo): void
    {
        $product = $this->productRepo->findById($productId);
        if ($product) {
            $prevStock = (int) $product['stock_quantity'];
            $newStock = $prevStock + $quantity;
            $this->productRepo->updateStock($productId, $newStock, $pdo);
            $this->inventoryRepo->record(
                $productId,
                $prevStock,
                $newStock,
                'ORDER_CANCELLATION_RESTORE',
                $orderDetailId,
                $actorId,
                $pdo
            );
        }
    }

    private function syncMasterOrderStatus(int $orderId, PDO $pdo): void
    {
        $items = $this->orderDetailRepo->findByOrderId($orderId);
        $statuses = array_column($items, 'fulfillment_status');
        $derivedStatus = OrderStatus::deriveFromItemStatuses($statuses);

        $order = $this->orderRepo->findById($orderId);
        if ($order && $order['order_status'] !== $derivedStatus->value) {
            $this->orderRepo->updateStatus($orderId, $derivedStatus->value, $pdo);
            $this->historyRepo->record(
                $orderId,
                null,
                $order['order_status'],
                $derivedStatus->value,
                null,
                "Master order status automatically derived from item fulfillment states",
                $pdo
            );
        }
    }

    private function enforceStatusTransition(string $current, string $next): void
    {
        if ($current === $next) {
            return;
        }

        $allowedTransitions = [
            'PENDING' => ['CONFIRMED', 'PROCESSING', 'CANCELLED'],
            'CONFIRMED' => ['PROCESSING', 'CANCELLED'],
            'PROCESSING' => ['SHIPPED', 'CANCELLED'],
            'SHIPPED' => ['DELIVERED'],
            'DELIVERED' => [], // Terminal
            'CANCELLED' => [], // Terminal
        ];

        $validNextStates = $allowedTransitions[$current] ?? [];
        if (!in_array($next, $validNextStates, true)) {
            throw new AppException(
                "Invalid status transition from {$current} to {$next}. Allowed transitions: [" . implode(', ', $validNextStates) . "]",
                'INVALID_STATE_TRANSITION',
                422
            );
        }
    }
}
