<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class OrderRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("
            SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
            FROM `orders` o
            INNER JOIN `users` u ON u.id = o.user_id
            WHERE o.id = :id
        ");
        $stmt->execute(['id' => $id]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            return null;
        }

        $order['delivery_address_snapshot'] = json_decode($order['delivery_address_snapshot'], true);
        return $order;
    }

    public function findByOrderNumber(string $orderNumber): ?array
    {
        $stmt = $this->db->prepare("
            SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
            FROM `orders` o
            INNER JOIN `users` u ON u.id = o.user_id
            WHERE o.order_number = :num
        ");
        $stmt->execute(['num' => $orderNumber]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            return null;
        }

        $order['delivery_address_snapshot'] = json_decode($order['delivery_address_snapshot'], true);
        return $order;
    }

    public function create(array $data, PDO $pdo): int
    {
        $stmt = $pdo->prepare("
            INSERT INTO `orders` (
                `order_number`, `user_id`, `subtotal`, `shipping_amount`, `total_amount`,
                `currency`, `payment_method`, `payment_status`, `order_status`,
                `delivery_address_snapshot`, `customer_notes`, `created_at`, `updated_at`
            ) VALUES (
                :order_number, :user_id, :subtotal, :shipping_amount, :total_amount,
                :currency, :payment_method, :payment_status, :order_status,
                :delivery_address_snapshot, :customer_notes, NOW(), NOW()
            )
        ");

        $stmt->execute([
            'order_number' => $data['order_number'],
            'user_id' => $data['user_id'],
            'subtotal' => number_format((float) $data['subtotal'], 2, '.', ''),
            'shipping_amount' => number_format((float) ($data['shipping_amount'] ?? 0), 2, '.', ''),
            'total_amount' => number_format((float) $data['total_amount'], 2, '.', ''),
            'currency' => $data['currency'] ?? 'INR',
            'payment_method' => $data['payment_method'],
            'payment_status' => $data['payment_status'] ?? 'PENDING',
            'order_status' => $data['order_status'] ?? 'PENDING',
            'delivery_address_snapshot' => json_encode($data['delivery_address_snapshot'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            'customer_notes' => $data['customer_notes'] ?? null,
        ]);

        return (int) $pdo->lastInsertId();
    }

    public function updateStatus(int $id, string $orderStatus, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("UPDATE `orders` SET `order_status` = :status, `updated_at` = NOW() WHERE `id` = :id");
        return $stmt->execute(['status' => $orderStatus, 'id' => $id]);
    }

    public function updatePaymentStatus(int $id, string $paymentStatus, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("UPDATE `orders` SET `payment_status` = :status, `updated_at` = NOW() WHERE `id` = :id");
        return $stmt->execute(['status' => $paymentStatus, 'id' => $id]);
    }

    public function listCustomerOrders(int $userId, int $page = 1, int $limit = 20): array
    {
        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM `orders` WHERE `user_id` = :user_id");
        $countStmt->execute(['user_id' => $userId]);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $stmt = $this->db->prepare("
            SELECT o.*,
                   (SELECT COUNT(*) FROM `order_details` od WHERE od.`order_id` = o.`id`) as total_items
            FROM `orders` o
            WHERE o.`user_id` = :user_id
            ORDER BY o.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute(['user_id' => $userId]);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($orders as &$order) {
            $order['delivery_address_snapshot'] = json_decode($order['delivery_address_snapshot'], true);
        }

        return [
            'data' => $orders,
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => (int) ceil($total / $limit),
            ],
        ];
    }

    public function listAdminOrders(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['order_status'])) {
            $where[] = "o.`order_status` = :order_status";
            $params['order_status'] = $filters['order_status'];
        }

        if (!empty($filters['payment_status'])) {
            $where[] = "o.`payment_status` = :payment_status";
            $params['payment_status'] = $filters['payment_status'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(o.`order_number` LIKE :search OR u.`name` LIKE :search OR u.`email` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        if (!empty($filters['start_date'])) {
            $where[] = "o.`created_at` >= :start_date";
            $params['start_date'] = $filters['start_date'] . ' 00:00:00';
        }

        if (!empty($filters['end_date'])) {
            $where[] = "o.`created_at` <= :end_date";
            $params['end_date'] = $filters['end_date'] . ' 23:59:59';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*) FROM `orders` o
            INNER JOIN `users` u ON u.`id` = o.`user_id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $stmt = $this->db->prepare("
            SELECT o.*, u.`name` as customer_name, u.`email` as customer_email,
                   (SELECT COUNT(*) FROM `order_details` od WHERE od.`order_id` = o.`id`) as total_items
            FROM `orders` o
            INNER JOIN `users` u ON u.`id` = o.`user_id`
            WHERE {$whereClause}
            ORDER BY o.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute($params);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($orders as &$order) {
            $order['delivery_address_snapshot'] = json_decode($order['delivery_address_snapshot'], true);
        }

        return [
            'data' => $orders,
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => (int) ceil($total / $limit),
            ],
        ];
    }
}
