<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class IdempotencyRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function find(int $userId, string $key, ?PDO $pdo = null): ?array
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("SELECT * FROM `checkout_idempotency` WHERE `user_id` = :user_id AND `idempotency_key` = :key");
        $stmt->execute(['user_id' => $userId, 'key' => $key]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(int $userId, string $key, string $requestHash, ?int $orderId = null, ?PDO $pdo = null): int
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            INSERT INTO `checkout_idempotency` (`user_id`, `idempotency_key`, `request_hash`, `order_id`, `created_at`)
            VALUES (:user_id, :key, :hash, :order_id, NOW())
        ");
        $stmt->execute([
            'user_id' => $userId,
            'key' => $key,
            'hash' => $requestHash,
            'order_id' => $orderId,
        ]);

        return (int) $db->lastInsertId();
    }

    public function attachOrder(int $userId, string $key, int $orderId, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("UPDATE `checkout_idempotency` SET `order_id` = :order_id WHERE `user_id` = :user_id AND `idempotency_key` = :key");
        return $stmt->execute([
            'order_id' => $orderId,
            'user_id' => $userId,
            'key' => $key,
        ]);
    }
}
