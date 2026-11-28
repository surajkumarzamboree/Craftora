<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class CategoryRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `categories` WHERE `id` = :id AND `deleted_at` IS NULL");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findBySlug(string $slug, bool $activeOnly = true): ?array
    {
        $sql = "SELECT * FROM `categories` WHERE `slug` = :slug AND `deleted_at` IS NULL";
        if ($activeOnly) {
            $sql .= " AND `status` = 'ACTIVE'";
        }
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['slug' => $slug]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `categories` (`name`, `slug`, `description`, `image_path`, `status`, `sort_order`, `created_at`, `updated_at`)
            VALUES (:name, :slug, :description, :image_path, :status, :sort_order, NOW(), NOW())
        ");
        $stmt->execute([
            'name' => trim($data['name']),
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'image_path' => $data['image_path'] ?? null,
            'status' => $data['status'] ?? 'ACTIVE',
            'sort_order' => (int) ($data['sort_order'] ?? 0),
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $fields = [];
        $params = ['id' => $id];

        $allowed = ['name', 'slug', 'description', 'image_path', 'status', 'sort_order'];
        foreach ($allowed as $col) {
            if (array_key_exists($col, $data)) {
                $fields[] = "`{$col}` = :{$col}";
                $params[$col] = $data[$col];
            }
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE `categories` SET " . implode(', ', $fields) . ", `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function softDelete(int $id): bool
    {
        $stmt = $this->db->prepare("UPDATE `categories` SET `deleted_at` = NOW(), `updated_at` = NOW() WHERE `id` = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function listActive(): array
    {
        $stmt = $this->db->query("
            SELECT c.*, (
                SELECT COUNT(*) FROM `products` p
                INNER JOIN `users` u ON u.`id` = p.`seller_id`
                WHERE p.`category_id` = c.`id`
                  AND p.`status` = 'ACTIVE'
                  AND p.`moderation_status` = 'APPROVED'
                  AND p.`deleted_at` IS NULL
                  AND u.`status` = 'ACTIVE'
            ) as product_count
            FROM `categories` c
            WHERE c.`status` = 'ACTIVE' AND c.`deleted_at` IS NULL
            ORDER BY c.`sort_order` ASC, c.`name` ASC
        ");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listAdmin(array $filters = [], int $page = 1, int $limit = 50): array
    {
        $where = ["c.`deleted_at` IS NULL"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "c.`status` = :status";
            $params['status'] = $filters['status'];
        }
        if (!empty($filters['search'])) {
            $where[] = "(c.`name` LIKE :search OR c.`slug` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM `categories` c WHERE {$whereClause}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT c.*, (
                SELECT COUNT(*) FROM `products` p WHERE p.`category_id` = c.`id` AND p.`deleted_at` IS NULL
            ) as product_count
            FROM `categories` c
            WHERE {$whereClause}
            ORDER BY c.`sort_order` ASC, c.`name` ASC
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
