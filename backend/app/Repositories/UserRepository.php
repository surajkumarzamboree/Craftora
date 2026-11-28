<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class UserRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("
            SELECT `id`, `name`, `email`, `phone`, `role`, `status`, `email_verified_at`, `last_login_at`, `created_at`, `updated_at`
            FROM `users`
            WHERE `id` = :id AND `deleted_at` IS NULL
        ");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByEmail(string $email, bool $includePassword = false): ?array
    {
        $fields = $includePassword
            ? "`id`, `name`, `email`, `password_hash`, `phone`, `role`, `status`, `last_login_at`"
            : "`id`, `name`, `email`, `phone`, `role`, `status`, `email_verified_at`, `last_login_at`, `created_at`";

        $stmt = $this->db->prepare("
            SELECT {$fields}
            FROM `users`
            WHERE `email` = :email AND `deleted_at` IS NULL
        ");
        $stmt->execute(['email' => strtolower(trim($email))]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `users` (`name`, `email`, `password_hash`, `phone`, `role`, `status`, `created_at`, `updated_at`)
            VALUES (:name, :email, :password_hash, :phone, :role, :status, NOW(), NOW())
        ");
        $stmt->execute([
            'name' => trim($data['name']),
            'email' => strtolower(trim($data['email'])),
            'password_hash' => $data['password_hash'],
            'phone' => trim($data['phone']),
            'role' => $data['role'],
            'status' => $data['status'] ?? 'ACTIVE',
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function updateProfile(int $id, array $data): bool
    {
        $fields = [];
        $params = ['id' => $id];

        if (isset($data['name'])) {
            $fields[] = "`name` = :name";
            $params['name'] = trim($data['name']);
        }
        if (isset($data['phone'])) {
            $fields[] = "`phone` = :phone";
            $params['phone'] = trim($data['phone']);
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE `users` SET " . implode(', ', $fields) . ", `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function updatePassword(int $id, string $newPasswordHash): bool
    {
        $stmt = $this->db->prepare("UPDATE `users` SET `password_hash` = :hash, `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL");
        return $stmt->execute(['hash' => $newPasswordHash, 'id' => $id]);
    }

    public function updateLastLogin(int $id): bool
    {
        $stmt = $this->db->prepare("UPDATE `users` SET `last_login_at` = NOW() WHERE `id` = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function updateStatus(int $id, string $status): bool
    {
        $stmt = $this->db->prepare("UPDATE `users` SET `status` = :status, `updated_at` = NOW() WHERE `id` = :id AND `deleted_at` IS NULL");
        return $stmt->execute(['status' => $status, 'id' => $id]);
    }

    public function softDelete(int $id): bool
    {
        $stmt = $this->db->prepare("UPDATE `users` SET `deleted_at` = NOW(), `updated_at` = NOW() WHERE `id` = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function listUsers(array $filters = [], int $page = 1, int $limit = 20): array
    {
        $where = ["`deleted_at` IS NULL"];
        $params = [];

        if (!empty($filters['role'])) {
            $where[] = "`role` = :role";
            $params['role'] = $filters['role'];
        }
        if (!empty($filters['status'])) {
            $where[] = "`status` = :status";
            $params['status'] = $filters['status'];
        }
        if (!empty($filters['search'])) {
            $where[] = "(`name` LIKE :search OR `email` LIKE :search OR `phone` LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM `users` WHERE {$whereClause}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $sql = "
            SELECT `id`, `name`, `email`, `phone`, `role`, `status`, `email_verified_at`, `last_login_at`, `created_at`
            FROM `users`
            WHERE {$whereClause}
            ORDER BY `created_at` DESC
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

    public function countActiveAdmins(): int
    {
        $stmt = $this->db->query("SELECT COUNT(*) FROM `users` WHERE `role` = 'ADMIN' AND `status` = 'ACTIVE' AND `deleted_at` IS NULL");
        return (int) $stmt->fetchColumn();
    }
}
