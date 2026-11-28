<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Exceptions\AppException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\OrderRepository;
use Craftora\Repositories\PaymentAdjustmentRepository;
use Craftora\Repositories\PaymentRepository;

class PaymentService
{
    private PaymentRepository $paymentRepo;
    private PaymentAdjustmentRepository $adjustmentRepo;
    private OrderRepository $orderRepo;
    private AuditLogRepository $auditRepo;

    public function __construct(
        PaymentRepository $paymentRepo,
        PaymentAdjustmentRepository $adjustmentRepo,
        OrderRepository $orderRepo,
        AuditLogRepository $auditRepo
    ) {
        $this->paymentRepo = $paymentRepo;
        $this->adjustmentRepo = $adjustmentRepo;
        $this->orderRepo = $orderRepo;
        $this->auditRepo = $auditRepo;
    }

    public function listPayments(array $filters = [], int $page = 1, int $limit = 20): array
    {
        return $this->paymentRepo->listAdminPayments($filters, $page, $limit);
    }

    public function getPaymentById(int $id): array
    {
        $payment = $this->paymentRepo->findById($id);
        if (!$payment) {
            throw new NotFoundException("Payment record not found.");
        }

        $payment['adjustments'] = $this->adjustmentRepo->findByPaymentId($id);
        return $payment;
    }

    public function confirmCodCollection(int $paymentId, int $adminId): array
    {
        $payment = $this->getPaymentById($paymentId);

        if ($payment['payment_method'] !== 'CASH_ON_DELIVERY') {
            throw new AppException('Payment method is not Cash on Delivery.', 'INVALID_PAYMENT_METHOD', 422);
        }

        if ($payment['status'] === 'PAID') {
            throw new AppException('Payment has already been marked as collected.', 'ALREADY_PAID', 422);
        }

        $now = date('Y-m-d H:i:s');
        $this->paymentRepo->updateStatus($paymentId, 'PAID', $now);
        $this->orderRepo->updatePaymentStatus((int) $payment['order_id'], 'PAID');

        $this->auditRepo->record($adminId, 'COD_PAYMENT_COLLECTION_CONFIRMED', 'payments', $paymentId, [
            'amount' => $payment['amount'],
            'collected_at' => $now,
        ]);

        return $this->getPaymentById($paymentId);
    }

    public function updatePaymentStatus(int $paymentId, string $status, int $adminId): array
    {
        $payment = $this->getPaymentById($paymentId);

        $allowed = ['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED'];
        if (!in_array($status, $allowed, true)) {
            throw new AppException('Invalid payment status.', 'INVALID_PAYMENT_STATUS', 422);
        }

        $paidAt = $status === 'PAID' ? date('Y-m-d H:i:s') : null;
        $this->paymentRepo->updateStatus($paymentId, $status, $paidAt);
        $this->orderRepo->updatePaymentStatus((int) $payment['order_id'], $status);

        $this->auditRepo->record($adminId, 'PAYMENT_STATUS_UPDATED', 'payments', $paymentId, [
            'previous' => $payment['status'],
            'new' => $status,
        ]);

        return $this->getPaymentById($paymentId);
    }
}
