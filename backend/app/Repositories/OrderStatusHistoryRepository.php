<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class OrderStatusHistoryRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function record(
        int $orderId,
        ?int $orderDetailId,
        string $previousStatus,
        string $newStatus,
        ?int $changedBy = null,
        ?string $remarks = null,
        ?PDO $pdo = null
    ): int {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            INSERT INTO `order_status_history` (
                `order_id`, `order_detail_id`, `previous_status`,
                `new_status`, `changed_by`, `remarks`, `created_at`
            ) VALUES (
                :order_id, :order_detail_id, :previous_status,
                :new_status, :changed_by, :remarks, NOW()
            )
        ");

        $stmt->execute([
            'order_id' => $orderId,
            'order_detail_id' => $orderDetailId,
            'previous_status' => $previousStatus,
            'new_status' => $newStatus,
            'changed_by' => $changedBy,
            'remarks' => $remarks,
        ]);

        return (int) $db->lastInsertId();
    }

    public function findByOrderId(int $orderId): array
    {
        $stmt = $this->db->prepare("
            SELECT osh.*, u.`name` as changed_by_name, u.`role` as changed_by_role
            FROM `order_status_history` osh
            LEFT JOIN `users` u ON u.`id` = osh.`changed_by`
            WHERE osh.`order_id` = :order_id
            ORDER BY osh.`created_at` ASC, osh.`id` ASC
        ");
        $stmt->execute(['order_id' => $orderId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
