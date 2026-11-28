<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class ProductRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id, bool $publicOnly = false): ?array
    {
        $sql = "
            SELECT p.*,
                   c.name as category_name, c.slug as category_slug, c.status as category_status,
                   sp.shop_name, sp.shop_slug, sp.city as shop_city, sp.state as shop_state, sp.logo_path as shop_logo,
                   u.status as seller_account_status
            FROM `products` p
            INNER JOIN `categories` c ON c.id = p.category_id
            INNER JOIN `users` u ON u.id = p.seller_id
            INNER JOIN `seller_profiles` sp ON sp.user_id = u.id
            WHERE p.id = :id AND p.deleted_at IS NULL
        ";

        if ($publicOnly) {
            $sql .= " AND p.status = 'ACTIVE' AND p.moderation_status = 'APPROVED' AND c.status = 'ACTIVE' AND u.status = 'ACTIVE'";
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            return null;
        }

        $product['images'] = $this->loadProductImages((int) $product['id']);
        return $product;
    }

    public function findBySlug(string $slug, bool $publicOnly = true): ?array
    {
        $sql = "
            SELECT p.*,
                   c.name as category_name, c.slug as category_slug, c.status as category_status,
                   sp.shop_name, sp.shop_slug, sp.city as shop_city, sp.state as shop_state, sp.logo_path as shop_logo,
                   u.status as seller_account_status
            FROM `products` p
            INNER JOIN `categories` c ON c.id = p.category_id
            INNER JOIN `users` u ON u.id = p.seller_id
            INNER JOIN `seller_profiles` sp ON sp.user_id = u.id
            WHERE p.slug = :slug AND p.deleted_at IS NULL
        ";

        if ($publicOnly) {
            $sql .= " AND p.status = 'ACTIVE' AND p.moderation_status = 'APPROVED' AND c.status = 'ACTIVE' AND u.status = 'ACTIVE'";
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['slug' => $slug]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            return null;
        }

        $product['images'] = $this->loadProductImages((int) $product['id']);
        return $product;
    }

    private function loadProductImages(int $productId): array
    {
        $stmt = $this->db->prepare("
            SELECT `id`, `storage_path`, `alt_text`, `sort_order`, `is_primary`
            FROM `product_images`
            WHERE `product_id` = :product_id
            ORDER BY `is_primary` DESC, `sort_order` ASC, `id` ASC
        ");
        $stmt->execute(['product_id' => $productId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `products` (
                `seller_id`, `category_id`, `name`, `slug`, `sku`,
                `short_description`, `description`, `price`, `stock_quantity`,
                `material`, `dimensions`, `weight`, `care_instructions`,
                `status`, `moderation_status`, `is_featured`, `created_at`, `updated_at`
            ) VALUES (
                :seller_id, :category_id, :name, :slug, :sku,
                :short_description, :description, :price, :stock_quantity,
                :material, :dimensions, :weight, :care_instructions,
                :status, :moderation_status, :is_featured, NOW(), NOW()
            )
        ");

        $stmt->execute([
            'seller_id' => $data['seller_id'],
            'category_id' => $data['category_id'],
            'name' => trim($data['name']),
            'slug' => $data['slug'],
            'sku' => $data['sku'],
            'short_description' => $data['short_description'] ?? null,
            'description' => trim($data['description']),
            'price' => number_format((float) $data['price'], 2, '.', ''),
            'stock_quantity' => (int) ($data['stock_quantity'] ?? 0),
            'material' => $data['material'] ?? null,
            'dimensions' => $data['dimensions'] ?? null,
            'weight' => $data['weight'] ?? null,
            'care_instructions' => $data['care_instructions'] ?? null,
            'status' => $data['status'] ?? 'DRAFT',
            'moderation_status' => $data['moderation_status'] ?? 'PENDING',
            'is_featured' => (int) ($data['is_featured'] ?? 0),
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $fields = [];
        $params = ['id' => $id];

        $allowed = [
            'category_id', 'name', 'slug', 'sku', 'short_description', 'description',
            'price', 'stock_quantity', 'material', 'dimensions', 'weight', 'care_instructions',
            'status', 'moderation_status', 'rejection_reason', 'is_featured'
        ];

        foreach ($allowed as $col) {
            if (array_key_exists($col, $data)) {
                $fields[] = "`{$col}` = :{$col}";
                $params[$col] = $col === 'price'
                    ? number_format((float) $data[$col], 2, '.', '')
                    : $data[$col];
            }
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE `products` SET " . implode(', ', $fields) . ", `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function updateStock(int $id, int $newStock, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("UPDATE `products` SET `stock_quantity` = :stock, `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL");
        return $stmt->execute(['stock' => max(0, $newStock), 'id' => $id]);
    }

    public function lockProductsForUpdate(array $productIds, PDO $pdo): array
    {
        if (empty($productIds)) {
            return [];
        }

        // Deduplicate and sort IDs ascending to guarantee deterministic lock order and prevent deadlocks
        $sortedIds = array_values(array_unique(array_map('intval', $productIds)));
        sort($sortedIds);

        $placeholders = implode(',', array_fill(0, count($sortedIds), '?'));
        $sql = "
            SELECT p.*, c.status as category_status, u.status as seller_account_status
            FROM `products` p
            INNER JOIN `categories` c ON c.id = p.category_id
            INNER JOIN `users` u ON u.id = p.seller_id
            WHERE p.id IN ({$placeholders}) AND p.deleted_at IS NULL
            ORDER BY p.id ASC
            FOR UPDATE
        ";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($sortedIds);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $mapped = [];
        foreach ($rows as $row) {
            $mapped[(int) $row['id']] = $row;
        }
        return $mapped;
    }

    public function listPublic(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = [
            "p.`status` = 'ACTIVE'",
            "p.`moderation_status` = 'APPROVED'",
            "p.`deleted_at` IS NULL",
            "c.`status` = 'ACTIVE'",
            "c.`deleted_at` IS NULL",
            "u.`status` = 'ACTIVE'",
            "u.`deleted_at` IS NULL",
        ];
        $params = [];

        if (!empty($filters['category'])) {
            $where[] = "(c.`slug` = :cat_slug OR c.`id` = :cat_id)";
            $params['cat_slug'] = $filters['category'];
            $params['cat_id'] = is_numeric($filters['category']) ? (int) $filters['category'] : 0;
        }

        if (!empty($filters['seller'])) {
            $where[] = "(sp.`shop_slug` = :seller_slug OR sp.`user_id` = :seller_id)";
            $params['seller_slug'] = $filters['seller'];
            $params['seller_id'] = is_numeric($filters['seller']) ? (int) $filters['seller'] : 0;
        }

        if (isset($filters['minPrice']) && is_numeric($filters['minPrice'])) {
            $where[] = "p.`price` >= :min_price";
            $params['min_price'] = (float) $filters['minPrice'];
        }

        if (isset($filters['maxPrice']) && is_numeric($filters['maxPrice'])) {
            $where[] = "p.`price` <= :max_price";
            $params['max_price'] = (float) $filters['maxPrice'];
        }

        if (isset($filters['inStock']) && ($filters['inStock'] === true || $filters['inStock'] === 'true' || $filters['inStock'] === '1')) {
            $where[] = "p.`stock_quantity` > 0";
        }

        if (isset($filters['featured']) && ($filters['featured'] === true || $filters['featured'] === 'true' || $filters['featured'] === '1')) {
            $where[] = "p.`is_featured` = 1";
        }

        if (!empty($filters['search'])) {
            $where[] = "(p.`name` LIKE :search OR p.`short_description` LIKE :search OR p.`material` LIKE :search OR c.`name` LIKE :search OR sp.`shop_name` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*)
            FROM `products` p
            INNER JOIN `categories` c ON c.`id` = p.`category_id`
            INNER JOIN `users` u ON u.`id` = p.`seller_id`
            INNER JOIN `seller_profiles` sp ON sp.`user_id` = u.`id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        // Allowed sorting
        $sortColumn = match ($filters['sortBy'] ?? 'newest') {
            'price_asc' => "p.`price` ASC",
            'price_desc' => "p.`price` DESC",
            'name_asc' => "p.`name` ASC",
            'name_desc' => "p.`name` DESC",
            'featured' => "p.`is_featured` DESC, p.`created_at` DESC",
            default => "p.`created_at` DESC",
        };

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT p.`id`, p.`name`, p.`slug`, p.`sku`, p.`short_description`, p.`price`, p.`stock_quantity`,
                   p.`material`, p.`is_featured`, p.`created_at`,
                   c.`id` as category_id, c.`name` as category_name, c.`slug` as category_slug,
                   sp.`user_id` as seller_id, sp.`shop_name`, sp.`shop_slug`, sp.`city` as shop_city,
                   (
                       SELECT pi.`storage_path`
                       FROM `product_images` pi
                       WHERE pi.`product_id` = p.`id`
                       ORDER BY pi.`is_primary` DESC, pi.`sort_order` ASC, pi.`id` ASC
                       LIMIT 1
                   ) as primary_image
            FROM `products` p
            INNER JOIN `categories` c ON c.`id` = p.`category_id`
            INNER JOIN `users` u ON u.`id` = p.`seller_id`
            INNER JOIN `seller_profiles` sp ON sp.`user_id` = u.`id`
            WHERE {$whereClause}
            ORDER BY {$sortColumn}
            LIMIT {$limit} OFFSET {$offset}
        ";

        $stmt = $this->db->prepare($sql);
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

    public function listSellerProducts(int $sellerId, array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["p.`seller_id` = :seller_id", "p.`deleted_at` IS NULL"];
        $params = ['seller_id' => $sellerId];

        if (!empty($filters['status'])) {
            $where[] = "p.`status` = :status";
            $params['status'] = $filters['status'];
        }

        if (!empty($filters['moderation_status'])) {
            $where[] = "p.`moderation_status` = :moderation_status";
            $params['moderation_status'] = $filters['moderation_status'];
        }

        if (!empty($filters['category_id'])) {
            $where[] = "p.`category_id` = :cat_id";
            $params['cat_id'] = (int) $filters['category_id'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(p.`name` LIKE :search OR p.`sku` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM `products` p WHERE {$whereClause}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT p.*, c.`name` as category_name, c.`slug` as category_slug,
                   (
                       SELECT pi.`storage_path`
                       FROM `product_images` pi
                       WHERE pi.`product_id` = p.`id`
                       ORDER BY pi.`is_primary` DESC, pi.`sort_order` ASC, pi.`id` ASC
                       LIMIT 1
                   ) as primary_image
            FROM `products` p
            INNER JOIN `categories` c ON c.`id` = p.`category_id`
            WHERE {$whereClause}
            ORDER BY p.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ";

        $stmt = $this->db->prepare($sql);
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

    public function listAdminProducts(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["p.`deleted_at` IS NULL"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "p.`status` = :status";
            $params['status'] = $filters['status'];
        }

        if (!empty($filters['moderation_status'])) {
            $where[] = "p.`moderation_status` = :moderation_status";
            $params['moderation_status'] = $filters['moderation_status'];
        }

        if (!empty($filters['seller_id'])) {
            $where[] = "p.`seller_id` = :seller_id";
            $params['seller_id'] = (int) $filters['seller_id'];
        }

        if (!empty($filters['category_id'])) {
            $where[] = "p.`category_id` = :cat_id";
            $params['cat_id'] = (int) $filters['category_id'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(p.`name` LIKE :search OR p.`sku` LIKE :search OR sp.`shop_name` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*)
            FROM `products` p
            INNER JOIN `seller_profiles` sp ON sp.`user_id` = p.`seller_id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT p.*, c.`name` as category_name, sp.`shop_name`, sp.`shop_slug`,
                   (
                       SELECT pi.`storage_path`
                       FROM `product_images` pi
                       WHERE pi.`product_id` = p.`id`
                       ORDER BY pi.`is_primary` DESC, pi.`sort_order` ASC, pi.`id` ASC
                       LIMIT 1
                   ) as primary_image
            FROM `products` p
            INNER JOIN `categories` c ON c.`id` = p.`category_id`
            INNER JOIN `seller_profiles` sp ON sp.`user_id` = p.`seller_id`
            WHERE {$whereClause}
            ORDER BY p.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ";

        $stmt = $this->db->prepare($sql);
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
