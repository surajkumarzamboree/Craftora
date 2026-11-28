<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class OrderDetailRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data, PDO $pdo): int
    {
        $stmt = $pdo->prepare("
            INSERT INTO `order_details` (
                `order_id`, `product_id`, `seller_id`, `product_name_snapshot`,
                `product_image_snapshot`, `sku_snapshot`, `quantity`,
                `unit_price`, `subtotal`, `fulfillment_status`, `created_at`, `updated_at`
            ) VALUES (
                :order_id, :product_id, :seller_id, :product_name_snapshot,
                :product_image_snapshot, :sku_snapshot, :quantity,
                :unit_price, :subtotal, :fulfillment_status, NOW(), NOW()
            )
        ");

        $stmt->execute([
            'order_id' => $data['order_id'],
            'product_id' => $data['product_id'],
            'seller_id' => $data['seller_id'],
            'product_name_snapshot' => $data['product_name_snapshot'],
            'product_image_snapshot' => $data['product_image_snapshot'] ?? null,
            'sku_snapshot' => $data['sku_snapshot'],
            'quantity' => (int) $data['quantity'],
            'unit_price' => number_format((float) $data['unit_price'], 2, '.', ''),
            'subtotal' => number_format((float) $data['subtotal'], 2, '.', ''),
            'fulfillment_status' => $data['fulfillment_status'] ?? 'PENDING',
        ]);

        return (int) $pdo->lastInsertId();
    }

    public function findById(int $id, ?PDO $pdo = null): ?array
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            SELECT od.*, sp.shop_name, sp.shop_slug, o.order_number, o.user_id as customer_id, o.payment_method, o.payment_status
            FROM `order_details` od
            INNER JOIN `orders` o ON o.id = od.order_id
            INNER JOIN `seller_profiles` sp ON sp.user_id = od.seller_id
            WHERE od.id = :id
        ");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByOrderId(int $orderId): array
    {
        $stmt = $this->db->prepare("
            SELECT od.*, sp.shop_name, sp.shop_slug, sp.city as shop_city, p.slug as product_current_slug
            FROM `order_details` od
            INNER JOIN `seller_profiles` sp ON sp.user_id = od.seller_id
            LEFT JOIN `products` p ON p.id = od.product_id
            WHERE od.order_id = :order_id
            ORDER BY od.id ASC
        ");
        $stmt->execute(['order_id' => $orderId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findByOrderIdAndSeller(int $orderId, int $sellerId): array
    {
        $stmt = $this->db->prepare("
            SELECT od.*, p.slug as product_current_slug
            FROM `order_details` od
            LEFT JOIN `products` p ON p.id = od.product_id
            WHERE od.order_id = :order_id AND od.seller_id = :seller_id
            ORDER BY od.id ASC
        ");
        $stmt->execute(['order_id' => $orderId, 'seller_id' => $sellerId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function updateFulfillmentStatus(int $id, string $status, ?string $cancellationReason = null, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            UPDATE `order_details`
            SET `fulfillment_status` = :status,
                `cancellation_reason` = COALESCE(:reason, `cancellation_reason`),
                `updated_at` = NOW()
            WHERE `id` = :id
        ");
        return $stmt->execute([
            'status' => $status,
            'reason' => $cancellationReason,
            'id' => $id,
        ]);
    }

    public function listSellerOrders(int $sellerId, array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["od.`seller_id` = :seller_id"];
        $params = ['seller_id' => $sellerId];

        if (!empty($filters['fulfillment_status'])) {
            $where[] = "od.`fulfillment_status` = :fulfillment_status";
            $params['fulfillment_status'] = $filters['fulfillment_status'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(o.`order_number` LIKE :search OR od.`product_name_snapshot` LIKE :search OR od.`sku_snapshot` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*)
            FROM `order_details` od
            INNER JOIN `orders` o ON o.`id` = od.`order_id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $stmt = $this->db->prepare("
            SELECT od.*, o.`order_number`, o.`payment_method`, o.`payment_status`, o.`created_at` as order_created_at
            FROM `order_details` od
            INNER JOIN `orders` o ON o.`id` = od.`order_id`
            WHERE {$whereClause}
            ORDER BY od.`created_at` DESC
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
