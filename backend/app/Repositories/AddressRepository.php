<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class AddressRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findById(int $id, ?int $userId = null): ?array
    {
        $sql = "SELECT * FROM `addresses` WHERE `id` = :id";
        $params = ['id' => $id];
        if ($userId !== null) {
            $sql .= " AND `user_id` = :user_id";
            $params['user_id'] = $userId;
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function findByUserId(int $userId): array
    {
        $stmt = $this->db->prepare("
            SELECT * FROM `addresses`
            WHERE `user_id` = :user_id
            ORDER BY `is_default` DESC, `created_at` DESC
        ");
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getDefaultAddress(int $userId): ?array
    {
        $stmt = $this->db->prepare("
            SELECT * FROM `addresses`
            WHERE `user_id` = :user_id AND `is_default` = 1
            LIMIT 1
        ");
        $stmt->execute(['user_id' => $userId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(array $data): int
    {
        $userId = $data['user_id'];
        $isDefault = !empty($data['is_default']) ? 1 : 0;

        // If this is the customer's first address, make it default automatically
        $existingCount = $this->countUserAddresses($userId);
        if ($existingCount === 0) {
            $isDefault = 1;
        }

        if ($isDefault === 1) {
            $this->unsetDefault($userId);
        }

        $stmt = $this->db->prepare("
            INSERT INTO `addresses` (
                `user_id`, `full_name`, `phone`, `address_line_1`, `address_line_2`,
                `landmark`, `city`, `state`, `postal_code`, `country`, `is_default`,
                `created_at`, `updated_at`
            ) VALUES (
                :user_id, :full_name, :phone, :address_line_1, :address_line_2,
                :landmark, :city, :state, :postal_code, :country, :is_default,
                NOW(), NOW()
            )
        ");

        $stmt->execute([
            'user_id' => $userId,
            'full_name' => trim($data['fullName'] ?? $data['full_name'] ?? ''),
            'phone' => trim($data['phone'] ?? ''),
            'address_line_1' => trim($data['addressLine1'] ?? $data['address_line_1'] ?? ''),
            'address_line_2' => isset($data['addressLine2']) ? trim($data['addressLine2']) : (isset($data['address_line_2']) ? trim($data['address_line_2']) : null),
            'landmark' => isset($data['landmark']) ? trim($data['landmark']) : null,
            'city' => trim($data['city'] ?? ''),
            'state' => trim($data['state'] ?? ''),
            'postal_code' => trim($data['postalCode'] ?? $data['postal_code'] ?? ''),
            'country' => $data['country'] ?? 'India',
            'is_default' => $isDefault,
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, int $userId, array $data): bool
    {
        if (!empty($data['is_default'])) {
            $this->unsetDefault($userId);
        }

        $fields = [];
        $params = ['id' => $id, 'user_id' => $userId];

        $allowed = ['full_name', 'phone', 'address_line_1', 'address_line_2', 'landmark', 'city', 'state', 'postal_code', 'country', 'is_default'];
        foreach ($allowed as $col) {
            if (array_key_exists($col, $data)) {
                $fields[] = "`{$col}` = :{$col}";
                $params[$col] = $col === 'is_default' ? (int) $data[$col] : trim((string) $data[$col]);
            }
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE `addresses` SET " . implode(', ', $fields) . ", `updated_at` = NOW() WHERE `id` = :id AND `user_id` = :user_id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete(int $id, int $userId): bool
    {
        $stmt = $this->db->prepare("DELETE FROM `addresses` WHERE `id` = :id AND `user_id` = :user_id");
        $deleted = $stmt->execute(['id' => $id, 'user_id' => $userId]);

        // If default address was deleted, set another address as default if available
        $remaining = $this->findByUserId($userId);
        if (!empty($remaining)) {
            $hasDefault = false;
            foreach ($remaining as $addr) {
                if ($addr['is_default']) {
                    $hasDefault = true;
                    break;
                }
            }
            if (!$hasDefault) {
                $this->setDefault((int) $remaining[0]['id'], $userId);
            }
        }

        return $deleted;
    }

    public function setDefault(int $id, int $userId): bool
    {
        $this->unsetDefault($userId);
        $stmt = $this->db->prepare("UPDATE `addresses` SET `is_default` = 1, `updated_at` = NOW() WHERE `id` = :id AND `user_id` = :user_id");
        return $stmt->execute(['id' => $id, 'user_id' => $userId]);
    }

    private function unsetDefault(int $userId): void
    {
        $stmt = $this->db->prepare("UPDATE `addresses` SET `is_default` = 0 WHERE `user_id` = :user_id");
        $stmt->execute(['user_id' => $userId]);
    }

    private function countUserAddresses(int $userId): int
    {
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM `addresses` WHERE `user_id` = :user_id");
        $stmt->execute(['user_id' => $userId]);
        return (int) $stmt->fetchColumn();
    }
}
