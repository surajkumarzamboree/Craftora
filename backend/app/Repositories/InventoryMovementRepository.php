<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class InventoryMovementRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function record(
        int $productId,
        int $previousQuantity,
        int $newQuantity,
        string $movementType,
        ?int $orderDetailId = null,
        ?int $actorId = null,
        ?PDO $pdo = null
    ): int {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            INSERT INTO `inventory_movements` (
                `product_id`, `previous_quantity`, `new_quantity`,
                `quantity_change`, `movement_type`, `order_detail_id`,
                `actor_id`, `created_at`
            ) VALUES (
                :product_id, :prev_qty, :new_qty,
                :change_qty, :movement_type, :order_detail_id,
                :actor_id, NOW()
            )
        ");

        $stmt->execute([
            'product_id' => $productId,
            'prev_qty' => $previousQuantity,
            'new_qty' => $newQuantity,
            'change_qty' => $newQuantity - $previousQuantity,
            'movement_type' => $movementType,
            'order_detail_id' => $orderDetailId,
            'actor_id' => $actorId,
        ]);

        return (int) $db->lastInsertId();
    }

    public function findByProductId(int $productId, int $limit = 50): array
    {
        $stmt = $this->db->prepare("
            SELECT im.*, u.name as actor_name
            FROM `inventory_movements` im
            LEFT JOIN `users` u ON u.id = im.actor_id
            WHERE im.product_id = :product_id
            ORDER BY im.created_at DESC
            LIMIT {$limit}
        ");
        $stmt->execute(['product_id' => $productId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
