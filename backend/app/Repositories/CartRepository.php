<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class CartRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getUserCart(int $userId): array
    {
        $stmt = $this->db->prepare("
            SELECT c.`id` as cart_id, c.`quantity`, c.`updated_at` as cart_updated_at,
                   p.`id` as product_id, p.`name` as product_name, p.`slug` as product_slug,
                   p.`sku`, p.`price`, p.`stock_quantity`, p.`status` as product_status,
                   p.`moderation_status`, p.`deleted_at` as product_deleted_at,
                   cat.`id` as category_id, cat.`name` as category_name, cat.`status` as category_status,
                   sp.`user_id` as seller_id, sp.`shop_name`, sp.`shop_slug`,
                   u.`status` as seller_status,
                   (
                       SELECT pi.`storage_path`
                       FROM `product_images` pi
                       WHERE pi.`product_id` = p.`id`
                       ORDER BY pi.`is_primary` DESC, pi.`sort_order` ASC, pi.`id` ASC
                       LIMIT 1
                   ) as primary_image
            FROM `cart` c
            INNER JOIN `products` p ON p.`id` = c.`product_id`
            INNER JOIN `categories` cat ON cat.`id` = p.`category_id`
            INNER JOIN `users` u ON u.`id` = p.`seller_id`
            INNER JOIN `seller_profiles` sp ON sp.`user_id` = u.`id`
            WHERE c.`user_id` = :user_id
            ORDER BY c.`updated_at` DESC
        ");
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findItem(int $userId, int $productId): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `cart` WHERE `user_id` = :user_id AND `product_id` = :product_id");
        $stmt->execute(['user_id' => $userId, 'product_id' => $productId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function addItem(int $userId, int $productId, int $quantity): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `cart` (`user_id`, `product_id`, `quantity`, `created_at`, `updated_at`)
            VALUES (:user_id, :product_id, :quantity, NOW(), NOW())
            ON DUPLICATE KEY UPDATE `quantity` = `quantity` + VALUES(`quantity`), `updated_at` = NOW()
        ");
        $stmt->execute([
            'user_id' => $userId,
            'product_id' => $productId,
            'quantity' => $quantity,
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function updateQuantity(int $userId, int $productId, int $quantity): bool
    {
        $stmt = $this->db->prepare("
            UPDATE `cart`
            SET `quantity` = :quantity, `updated_at` = NOW()
            WHERE `user_id` = :user_id AND `product_id` = :product_id
        ");
        return $stmt->execute([
            'quantity' => $quantity,
            'user_id' => $userId,
            'product_id' => $productId,
        ]);
    }

    public function removeItem(int $userId, int $productId): bool
    {
        $stmt = $this->db->prepare("DELETE FROM `cart` WHERE `user_id` = :user_id AND `product_id` = :product_id");
        return $stmt->execute(['user_id' => $userId, 'product_id' => $productId]);
    }

    public function clearUserCart(int $userId, ?PDO $pdo = null): bool
    {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("DELETE FROM `cart` WHERE `user_id` = :user_id");
        return $stmt->execute(['user_id' => $userId]);
    }

    public function lockUserCart(int $userId, PDO $pdo): array
    {
        $stmt = $pdo->prepare("
            SELECT c.*, p.price, p.stock_quantity, p.name as product_name, p.status as product_status,
                   p.moderation_status, p.deleted_at as product_deleted_at, p.seller_id, p.sku,
                   cat.status as category_status, u.status as seller_status,
                   (
                       SELECT pi.storage_path
                       FROM product_images pi
                       WHERE pi.product_id = p.id
                       ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                       LIMIT 1
                   ) as primary_image
            FROM `cart` c
            INNER JOIN `products` p ON p.id = c.product_id
            INNER JOIN `categories` cat ON cat.id = p.category_id
            INNER JOIN `users` u ON u.id = p.seller_id
            WHERE c.user_id = :user_id
            ORDER BY c.product_id ASC
            FOR UPDATE
        ");
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
