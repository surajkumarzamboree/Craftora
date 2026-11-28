<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class SellerProfileRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("
            SELECT sp.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone, u.status as account_status
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.id = sp.user_id
            WHERE sp.`id` = :id
        ");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByUserId(int $userId): ?array
    {
        $stmt = $this->db->prepare("
            SELECT sp.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone, u.status as account_status
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.id = sp.user_id
            WHERE sp.`user_id` = :user_id
        ");
        $stmt->execute(['user_id' => $userId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByShopSlug(string $slug): ?array
    {
        $stmt = $this->db->prepare("
            SELECT sp.`id`, sp.`user_id`, sp.`shop_name`, sp.`shop_slug`, sp.`description`, sp.`logo_path`,
                   sp.`business_address`, sp.`city`, sp.`state`, sp.`postal_code`, sp.`verification_status`,
                   sp.`created_at`, u.`name` as owner_name
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.`id` = sp.`user_id`
            WHERE sp.`shop_slug` = :slug
              AND u.`status` = 'ACTIVE'
              AND u.`deleted_at` IS NULL
        ");
        $stmt->execute(['slug' => $slug]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `seller_profiles` (
                `user_id`, `shop_name`, `shop_slug`, `description`, `logo_path`,
                `business_address`, `city`, `state`, `postal_code`,
                `verification_status`, `created_at`, `updated_at`
            ) VALUES (
                :user_id, :shop_name, :shop_slug, :description, :logo_path,
                :business_address, :city, :state, :postal_code,
                :verification_status, NOW(), NOW()
            )
        ");
        $stmt->execute([
            'user_id' => $data['user_id'],
            'shop_name' => trim($data['shop_name']),
            'shop_slug' => $data['shop_slug'],
            'description' => $data['description'] ?? null,
            'logo_path' => $data['logo_path'] ?? null,
            'business_address' => trim($data['business_address']),
            'city' => trim($data['city']),
            'state' => trim($data['state']),
            'postal_code' => trim($data['postal_code']),
            'verification_status' => $data['verification_status'] ?? 'PENDING',
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(int $userId, array $data): bool
    {
        $fields = [];
        $params = ['user_id' => $userId];

        $allowed = ['shop_name', 'shop_slug', 'description', 'logo_path', 'business_address', 'city', 'state', 'postal_code'];
        foreach ($allowed as $col) {
            if (array_key_exists($col, $data)) {
                $fields[] = "`{$col}` = :{$col}";
                $params[$col] = $data[$col];
            }
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE `seller_profiles` SET " . implode(', ', $fields) . ", `updated_at` = NOW() WHERE `user_id` = :user_id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function updateVerificationStatus(int $userId, string $status, ?string $reason, ?int $approvedBy): bool
    {
        $approvedAtSql = ($status === 'APPROVED') ? 'NOW()' : '`approved_at`';
        $stmt = $this->db->prepare("
            UPDATE `seller_profiles`
            SET `verification_status` = :status,
                `rejection_reason` = :reason,
                `approved_by` = :approved_by,
                `approved_at` = {$approvedAtSql},
                `updated_at` = NOW()
            WHERE `user_id` = :user_id
        ");
        return $stmt->execute([
            'status' => $status,
            'reason' => $reason,
            'approved_by' => $approvedBy,
            'user_id' => $userId,
        ]);
    }

    public function listSellers(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["u.`role` = 'SELLER'", "u.`deleted_at` IS NULL"];
        $params = [];

        if (!empty($filters['verification_status'])) {
            $where[] = "sp.`verification_status` = :verification_status";
            $params['verification_status'] = $filters['verification_status'];
        }
        if (!empty($filters['status'])) {
            $where[] = "u.`status` = :status";
            $params['status'] = $filters['status'];
        }
        if (!empty($filters['search'])) {
            $where[] = "(sp.`shop_name` LIKE :search OR u.`name` LIKE :search OR u.`email` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("
            SELECT COUNT(*)
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.`id` = sp.`user_id`
            WHERE {$whereClause}
        ");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT sp.*, u.`name` as owner_name, u.`email` as owner_email, u.`phone` as owner_phone, u.`status` as account_status,
                   (SELECT COUNT(*) FROM `products` p WHERE p.`seller_id` = u.`id` AND p.`deleted_at` IS NULL) as total_products
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.`id` = sp.`user_id`
            WHERE {$whereClause}
            ORDER BY sp.`created_at` DESC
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
