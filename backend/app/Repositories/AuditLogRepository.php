<?php

declare(strict_types=1);

namespace Craftora\Repositories;

use Craftora\Core\Database;
use PDO;

class AuditLogRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function record(
        ?int $actorId,
        string $action,
        string $entityType,
        ?int $entityId = null,
        ?array $metadata = null,
        ?PDO $pdo = null
    ): int {
        $db = $pdo ?? $this->db;
        $stmt = $db->prepare("
            INSERT INTO `audit_logs` (`actor_id`, `action`, `entity_type`, `entity_id`, `metadata`, `created_at`)
            VALUES (:actor_id, :action, :entity_type, :entity_id, :metadata, NOW())
        ");

        $stmt->execute([
            'actor_id' => $actorId,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'metadata' => $metadata ? json_encode($metadata, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) : null,
        ]);

        return (int) $db->lastInsertId();
    }

    public function list(array $filters = [], int $page = 1, int $limit = 50): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['action'])) {
            $where[] = "al.`action` = :action";
            $params['action'] = $filters['action'];
        }

        if (!empty($filters['entity_type'])) {
            $where[] = "al.`entity_type` = :entity_type";
            $params['entity_type'] = $filters['entity_type'];
        }

        if (!empty($filters['actor_id'])) {
            $where[] = "al.`actor_id` = :actor_id";
            $params['actor_id'] = (int) $filters['actor_id'];
        }

        $whereClause = implode(' AND ', $where);

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM `audit_logs` al WHERE {$whereClause}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;
        $stmt = $this->db->prepare("
            SELECT al.*, u.`name` as actor_name, u.`email` as actor_email, u.`role` as actor_role
            FROM `audit_logs` al
            LEFT JOIN `users` u ON u.`id` = al.`actor_id`
            WHERE {$whereClause}
            ORDER BY al.`created_at` DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute($params);
        $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($records as &$rec) {
            $rec['metadata'] = $rec['metadata'] ? json_decode($rec['metadata'], true) : null;
        }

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
