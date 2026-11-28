<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class PaymentAdjustmentRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data, ?PDO $pdo = null): int
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            INSERT INTO `payment_adjustments` (
                `payment_id`, `order_detail_id`, `adjustment_type`,
                `amount`, `reason`, `reference`, `created_by`, `created_at`
            ) VALUES (
                :payment_id, :order_detail_id, :adjustment_type,
                :amount, :reason, :reference, :created_by, NOW()
            )
        ");

        $stmt->execute([
            'payment_id' => $data['payment_id'],
            'order_detail_id' => $data['order_detail_id'] ?? null,
            'adjustment_type' => $data['adjustment_type'] ?? 'REFUND',
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'reason' => trim($data['reason']),
            'reference' => $data['reference'],
            'created_by' => $data['created_by'] ?? null,
        ]);

        return (int) $db->lastInsertId();
    }

    public function findByPaymentId(int $paymentId): array
    {
        $stmt = $this->db->prepare("
            SELECT pa.*, u.`name` as created_by_name
            FROM `payment_adjustments` pa
            LEFT JOIN `users` u ON u.`id` = pa.`created_by`
            WHERE pa.`payment_id` = :payment_id
            ORDER BY pa.`created_at` ASC
        ");
        $stmt->execute(['payment_id' => $paymentId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
