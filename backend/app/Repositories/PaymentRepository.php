<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class PaymentRepository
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
            INSERT INTO `payments` (
                `order_id`, `payment_method`, `transaction_reference`,
                `amount`, `currency`, `status`, `paid_at`, `created_at`, `updated_at`
            ) VALUES (
                :order_id, :payment_method, :transaction_reference,
                :amount, :currency, :status, :paid_at, NOW(), NOW()
            )
        ");

        $stmt->execute([
            'order_id' => $data['order_id'],
            'payment_method' => $data['payment_method'],
            'transaction_reference' => $data['transaction_reference'],
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'currency' => $data['currency'] ?? 'INR',
            'status' => $data['status'] ?? 'PENDING',
            'paid_at' => $data['paid_at'] ?? null,
        ]);

        return (int) $db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `payments` WHERE `id` = :id");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByOrderId(int $orderId, ?PDO $pdo = null): ?array
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("SELECT * FROM `payments` WHERE `order_id` = :order_id ORDER BY `id` DESC LIMIT 1");
        $stmt->execute(['order_id' => $orderId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function updateStatus(int $id, string $status, ?string $paidAt = null, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $sql = "UPDATE `payments` SET `status` = :status, `updated_at` = NOW()";
        $params = ['status' => $status, 'id' => $id];

        if ($paidAt !== null) {
            $sql .= ", `paid_at` = :paid_at";
            $params['paid_at'] = $paidAt;
        }

        $sql .= " WHERE `id` = :id";
        $stmt = $db->prepare($sql);
        return $stmt->execute($params);
    }

    public function listAdminPayments(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "p.`status` = :status";
            $params['status'] = $filters['status'];
        }

        if (!empty($filters['payment_method'])) {
            $where[] = "p.`payment_method` = :method";
            $params['method'] = $filters['payment_method'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(p.`transaction_reference` LIKE :search OR o.`order_number` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*) FROM `payments` p
            INNER JOIN `orders` o ON o.`id` = p.`order_id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $stmt = $this->db->prepare("
            SELECT p.*, o.`order_number`, o.`user_id` as customer_id
            FROM `payments` p
            INNER JOIN `orders` o ON o.`id` = p.`order_id`
            WHERE {$whereClause}
            ORDER BY p.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute($params);
        $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return [
            'data' => $records,
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => (int) ceil($total / $limit),
            ],
        ];
    }
}
