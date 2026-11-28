<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class ProductImageRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findByProductId(int $productId): array
    {
        $stmt = $this->db->prepare("
            SELECT * FROM `product_images`
            WHERE `product_id` = :product_id
            ORDER BY `is_primary` DESC, `sort_order` ASC, `id` ASC
        ");
        $stmt->execute(['product_id' => $productId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `product_images` WHERE `id` = :id");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare("
            INSERT INTO `product_images` (`product_id`, `storage_path`, `alt_text`, `sort_order`, `is_primary`, `created_at`)
            VALUES (:product_id, :storage_path, :alt_text, :sort_order, :is_primary, NOW())
        ");
        $stmt->execute([
            'product_id' => $data['product_id'],
            'storage_path' => $data['storage_path'],
            'alt_text' => $data['alt_text'] ?? null,
            'sort_order' => (int) ($data['sort_order'] ?? 0),
            'is_primary' => (int) ($data['is_primary'] ?? 0),
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM `product_images` WHERE `id` = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function countByProductId(int $productId): int
    {
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM `product_images` WHERE `product_id` = :product_id");
        $stmt->execute(['product_id' => $productId]);
        return (int) $stmt->fetchColumn();
    }

    public function setPrimary(int $productId, int $imageId): void
    {
        // Unset primary for all product images
        $stmt1 = $this->db->prepare("UPDATE `product_images` SET `is_primary` = 0 WHERE `product_id` = :product_id");
        $stmt1->execute(['product_id' => $productId]);

        // Set target image as primary
        $stmt2 = $this->db->prepare("UPDATE `product_images` SET `is_primary` = 1 WHERE `id` = :id AND `product_id` = :product_id");
        $stmt2->execute(['id' => $imageId, 'product_id' => $productId]);
    }

    public function ensurePrimaryImage(int $productId): void
    {
        $stmt = $this->db->prepare("SELECT `id` FROM `product_images` WHERE `product_id` = :product_id AND `is_primary` = 1");
        $stmt->execute(['product_id' => $productId]);
        if (!$stmt->fetch()) {
            $fallbackStmt = $this->db->prepare("UPDATE `product_images` SET `is_primary` = 1 WHERE `product_id` = :product_id ORDER BY `sort_order` ASC, `id` ASC LIMIT 1");
            $fallbackStmt->execute(['product_id' => $productId]);
        }
    }
}
