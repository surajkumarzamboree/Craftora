<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\ConflictException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AddressRepository;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\CartRepository;
use Craftora\Repositories\IdempotencyRepository;
use Craftora\Repositories\InventoryMovementRepository;
use Craftora\Repositories\OrderDetailRepository;
use Craftora\Repositories\OrderRepository;
use Craftora\Repositories\OrderStatusHistoryRepository;
use Craftora\Repositories\PaymentRepository;
use Craftora\Repositories\ProductRepository;
use Craftora\Validators\CheckoutValidator;
use PDO;

class CheckoutService
{
    private CartRepository $cartRepo;
    private ProductRepository $productRepo;
    private AddressRepository $addressRepo;
    private OrderRepository $orderRepo;
    private OrderDetailRepository $orderDetailRepo;
    private PaymentRepository $paymentRepo;
    private OrderStatusHistoryRepository $historyRepo;
    private InventoryMovementRepository $inventoryRepo;
    private IdempotencyRepository $idempotencyRepo;
    private AuditLogRepository $auditRepo;
    private CheckoutValidator $validator;

    public function __construct(
        CartRepository $cartRepo,
        ProductRepository $productRepo,
        AddressRepository $addressRepo,
        OrderRepository $orderRepo,
        OrderDetailRepository $orderDetailRepo,
        PaymentRepository $paymentRepo,
        OrderStatusHistoryRepository $historyRepo,
        InventoryMovementRepository $inventoryRepo,
        IdempotencyRepository $idempotencyRepo,
        AuditLogRepository $auditRepo,
        CheckoutValidator $validator
    ) {
        $this->cartRepo = $cartRepo;
        $this->productRepo = $productRepo;
        $this->addressRepo = $addressRepo;
        $this->orderRepo = $orderRepo;
        $this->orderDetailRepo = $orderDetailRepo;
        $this->paymentRepo = $paymentRepo;
        $this->historyRepo = $historyRepo;
        $this->inventoryRepo = $inventoryRepo;
        $this->idempotencyRepo = $idempotencyRepo;
        $this->auditRepo = $auditRepo;
        $this->validator = $validator;
    }

    public function previewCheckout(int $userId, ?int $addressId = null): array
    {
        $rawItems = $this->cartRepo->getUserCart($userId);
        if (empty($rawItems)) {
            throw new AppException('Your shopping cart is empty.', 'EMPTY_CART', 422);
        }

        $address = null;
        if ($addressId !== null) {
            $address = $this->addressRepo->findById($addressId, $userId);
        } else {
            $address = $this->addressRepo->getDefaultAddress($userId);
        }

        $sellerGroups = [];
        $warnings = [];
        $subtotal = 0.0;
        $totalQuantity = 0;
        $canCheckout = true;

        foreach ($rawItems as $item) {
            $qty = (int) $item['quantity'];
            $stock = (int) $item['stock_quantity'];
            $price = (float) $item['price'];
            $sellerId = (int) $item['seller_id'];

            if ($item['product_status'] !== 'ACTIVE' || $item['moderation_status'] !== 'APPROVED' || $item['product_deleted_at'] !== null) {
                $canCheckout = false;
                $warnings[] = "Product '{$item['product_name']}' is no longer available.";
            } elseif ($item['category_status'] !== 'ACTIVE') {
                $canCheckout = false;
                $warnings[] = "Category for '{$item['product_name']}' is currently inactive.";
            } elseif ($item['seller_status'] !== 'ACTIVE') {
                $canCheckout = false;
                $warnings[] = "Artisan shop for '{$item['product_name']}' is currently inactive.";
            } elseif ($stock < $qty) {
                $canCheckout = false;
                $warnings[] = "Insufficient stock for '{$item['product_name']}' ({$stock} available, {$qty} in cart).";
            }

            $itemSubtotal = $price * $qty;
            $subtotal += $itemSubtotal;
            $totalQuantity += $qty;

            if (!isset($sellerGroups[$sellerId])) {
                $sellerGroups[$sellerId] = [
                    'sellerId' => $sellerId,
                    'shopName' => $item['shop_name'],
                    'shopSlug' => $item['shop_slug'],
                    'items' => [],
                    'subtotal' => 0.0,
                ];
            }

            $sellerGroups[$sellerId]['items'][] = [
                'productId' => (int) $item['product_id'],
                'productName' => $item['product_name'],
                'productSlug' => $item['product_slug'],
                'sku' => $item['sku'],
                'unitPrice' => number_format($price, 2, '.', ''),
                'quantity' => $qty,
                'subtotal' => number_format($itemSubtotal, 2, '.', ''),
                'primaryImage' => $item['primary_image'],
            ];
            $sellerGroups[$sellerId]['subtotal'] += $itemSubtotal;
        }

        foreach ($sellerGroups as &$group) {
            $group['subtotal'] = number_format($group['subtotal'], 2, '.', '');
        }

        $defaultShipping = (float) Config::get('payment.default_shipping_amount', 0);
        $totalAmount = $subtotal + $defaultShipping;

        return [
            'canCheckout' => $canCheckout && ($address !== null),
            'warnings' => array_values(array_unique($warnings)),
            'sellerGroups' => array_values($sellerGroups),
            'itemCount' => count($rawItems),
            'totalQuantity' => $totalQuantity,
            'subtotal' => number_format($subtotal, 2, '.', ''),
            'shippingAmount' => number_format($defaultShipping, 2, '.', ''),
            'totalAmount' => number_format($totalAmount, 2, '.', ''),
            'currency' => 'INR',
            'deliveryAddress' => $address,
            'supportedPaymentMethods' => ['CASH_ON_DELIVERY', 'DEMO_ONLINE'],
        ];
    }

    public function placeOrder(int $userId, array $data): array
    {
        $this->validator->validateCheckout($data);

        $addressId = (int) $data['addressId'];
        $paymentMethod = $data['paymentMethod'];
        $customerNotes = $data['customerNotes'] ?? null;
        $idempotencyKey = $data['idempotencyKey'] ?? null;

        if ($idempotencyKey === null || trim((string) $idempotencyKey) === '') {
            $idempotencyKey = 'idemp_' . bin2hex(random_bytes(16));
        }

        $requestPayloadHash = hash('sha256', json_encode([
            'addressId' => $addressId,
            'paymentMethod' => $paymentMethod,
            'customerNotes' => $customerNotes,
        ]));

        // Check idempotency: If this key has already been executed for this user
        $existingIdempotency = $this->idempotencyRepo->find($userId, $idempotencyKey);
        if ($existingIdempotency) {
            if ($existingIdempotency['request_hash'] !== $requestPayloadHash) {
                throw new ConflictException(
                    'Idempotency key has already been used with a different request payload.',
                    'IDEMPOTENCY_CONFLICT'
                );
            }

            // If an order was already created, return it idempotently!
            if (!empty($existingIdempotency['order_id'])) {
                $existingOrder = $this->orderRepo->findById((int) $existingIdempotency['order_id']);
                if ($existingOrder) {
                    $existingOrder['items'] = $this->orderDetailRepo->findByOrderId((int) $existingOrder['id']);
                    $existingOrder['payment'] = $this->paymentRepo->findByOrderId((int) $existingOrder['id']);
                    $existingOrder['idempotentReplay'] = true;
                    return $existingOrder;
                }
            }
        }

        // Verify address ownership
        $address = $this->addressRepo->findById($addressId, $userId);
        if (!$address) {
            throw new NotFoundException('Selected delivery address does not exist or does not belong to you.');
        }

        // Execute checkout transactionally
        $createdOrder = Database::transaction(function (PDO $pdo) use (
            $userId, $address, $paymentMethod, $customerNotes, $idempotencyKey, $requestPayloadHash, $existingIdempotency
        ) {
            // 1. Lock customer cart rows
            $cartItems = $this->cartRepo->lockUserCart($userId, $pdo);
            if (empty($cartItems)) {
                throw new AppException('Cannot place order: your cart is empty.', 'EMPTY_CART', 422);
            }

            // 2. Fetch and lock products deterministically (ORDER BY id ASC FOR UPDATE)
            $productIds = array_column($cartItems, 'product_id');
            $lockedProducts = $this->productRepo->lockProductsForUpdate($productIds, $pdo);

            // 3. Revalidate everything under database lock
            $subtotal = 0.0;
            $itemsToProcess = [];

            foreach ($cartItems as $cartRow) {
                $pid = (int) $cartRow['product_id'];
                $qty = (int) $cartRow['quantity'];

                if (!isset($lockedProducts[$pid])) {
                    throw new AppException("Product #{$pid} is no longer available.", 'PRODUCT_UNAVAILABLE', 422);
                }

                $prod = $lockedProducts[$pid];

                if ($prod['status'] !== 'ACTIVE' || $prod['moderation_status'] !== 'APPROVED' || $prod['deleted_at'] !== null) {
                    throw new AppException("Product '{$prod['name']}' is no longer available for purchase.", 'PRODUCT_UNAVAILABLE', 422);
                }

                if ($prod['category_status'] !== 'ACTIVE') {
                    throw new AppException("Category for '{$prod['name']}' is inactive.", 'CATEGORY_INACTIVE', 422);
                }

                if ($prod['seller_account_status'] !== 'ACTIVE') {
                    throw new AppException("Artisan for '{$prod['name']}' is inactive.", 'SELLER_INACTIVE', 422);
                }

                $availableStock = (int) $prod['stock_quantity'];
                if ($availableStock < $qty) {
                    throw new AppException(
                        "Insufficient stock for '{$prod['name']}'. Only {$availableStock} remaining, but {$qty} requested.",
                        'INSUFFICIENT_STOCK',
                        422
                    );
                }

                // Authoritative server-calculated pricing
                $unitPrice = (float) $prod['price'];
                $itemSubtotal = $unitPrice * $qty;
                $subtotal += $itemSubtotal;

                $itemsToProcess[] = [
                    'productId' => $pid,
                    'sellerId' => (int) $prod['seller_id'],
                    'productName' => $prod['name'],
                    'productImage' => $cartRow['primary_image'],
                    'sku' => $prod['sku'],
                    'quantity' => $qty,
                    'unitPrice' => $unitPrice,
                    'subtotal' => $itemSubtotal,
                    'currentStock' => $availableStock,
                ];
            }

            $shipping = (float) Config::get('payment.default_shipping_amount', 0);
            $totalAmount = $subtotal + $shipping;

            // 4. Generate unique human-readable order number
            $orderNumber = sprintf('CRT-%s-%06d', date('Y'), random_int(100000, 999999));

            // Address snapshot (immutable)
            $addressSnapshot = [
                'fullName' => $address['full_name'],
                'phone' => $address['phone'],
                'addressLine1' => $address['address_line_1'],
                'addressLine2' => $address['address_line_2'],
                'landmark' => $address['landmark'],
                'city' => $address['city'],
                'state' => $address['state'],
                'postalCode' => $address['postal_code'],
                'country' => $address['country'],
            ];

            // 5. Create master order
            $orderId = $this->orderRepo->create([
                'order_number' => $orderNumber,
                'user_id' => $userId,
                'subtotal' => $subtotal,
                'shipping_amount' => $shipping,
                'total_amount' => $totalAmount,
                'currency' => 'INR',
                'payment_method' => $paymentMethod,
                'payment_status' => $paymentMethod === 'DEMO_ONLINE' ? 'PAID' : 'PENDING',
                'order_status' => 'PENDING',
                'delivery_address_snapshot' => $addressSnapshot,
                'customer_notes' => $customerNotes,
            ], $pdo);

            // 6. Create order details & deduct inventory atomically
            $createdDetailIds = [];
            foreach ($itemsToProcess as $item) {
                $detailId = $this->orderDetailRepo->create([
                    'order_id' => $orderId,
                    'product_id' => $item['productId'],
                    'seller_id' => $item['sellerId'],
                    'product_name_snapshot' => $item['productName'],
                    'product_image_snapshot' => $item['productImage'],
                    'sku_snapshot' => $item['sku'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unitPrice'],
                    'subtotal' => $item['subtotal'],
                    'fulfillment_status' => 'PENDING',
                ], $pdo);

                $createdDetailIds[] = $detailId;

                // Atomic stock deduction
                $newStock = $item['currentStock'] - $item['quantity'];
                $this->productRepo->updateStock($item['productId'], $newStock, $pdo);

                // Record inventory movement ledger
                $this->inventoryRepo->record(
                    $item['productId'],
                    $item['currentStock'],
                    $newStock,
                    'PURCHASE_DEDUCTION',
                    $detailId,
                    $userId,
                    $pdo
                );
            }

            // 7. Create payment record
            $txnRef = sprintf('TXN-%s-%08d', strtoupper($paymentMethod === 'DEMO_ONLINE' ? 'DEMO' : 'COD'), random_int(10000000, 99999999));
            $paymentStatus = $paymentMethod === 'DEMO_ONLINE' ? 'PAID' : 'PENDING';
            $paidAt = $paymentStatus === 'PAID' ? date('Y-m-d H:i:s') : null;

            $this->paymentRepo->create([
                'order_id' => $orderId,
                'payment_method' => $paymentMethod,
                'transaction_reference' => $txnRef,
                'amount' => $totalAmount,
                'currency' => 'INR',
                'status' => $paymentStatus,
                'paid_at' => $paidAt,
            ], $pdo);

            // 8. Record initial order status history
            $this->historyRepo->record(
                $orderId,
                null,
                'NONE',
                'PENDING',
                $userId,
                "Order created with payment method {$paymentMethod}",
                $pdo
            );

            // 9. Clear customer's cart
            $this->cartRepo->clearUserCart($userId, $pdo);

            // 10. Record / update idempotency entry
            if ($existingIdempotency) {
                $this->idempotencyRepo->attachOrder($userId, $idempotencyKey, $orderId, $pdo);
            } else {
                $this->idempotencyRepo->create($userId, $idempotencyKey, $requestPayloadHash, $orderId, $pdo);
            }

            return $orderId;
        });

        $this->auditRepo->record($userId, 'ORDER_PLACED', 'orders', $createdOrder, [
            'payment_method' => $paymentMethod,
            'idempotency_key' => $idempotencyKey,
        ]);

        $order = $this->orderRepo->findById($createdOrder);
        $order['items'] = $this->orderDetailRepo->findByOrderId($createdOrder);
        $order['payment'] = $this->paymentRepo->findByOrderId($createdOrder);

        return $order;
    }
}
