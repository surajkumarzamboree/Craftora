<?php

declare(strict_types=1);

namespace Craftora\Tests\Integration;

use Craftora\Core\Database;
use Craftora\Tests\TestCase;
use PDO;

class LiveDatabaseConstraintsAndTransactionsTest extends TestCase
{
    private PDO $pdo;

    public function __construct()
    {
        $this->pdo = Database::getConnection('craftora_test');
    }

    public function testExpectedTablesExist(): void
    {
        $expected = [
            'users', 'seller_profiles', 'categories', 'products', 'product_images',
            'addresses', 'cart', 'orders', 'order_details',
            'payments', 'payment_adjustments', 'order_status_history',
            'inventory_movements', 'audit_logs', 'rate_limits', 'checkout_idempotency'
        ];

        $stmt = $this->pdo->query("SHOW TABLES");
        $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);

        foreach ($expected as $table) {
            $this->assertTrue(in_array($table, $tables, true), "Table '{$table}' exists in craftora_test");
        }
    }

    public function testDatabaseTransactionCommitAndRollback(): void
    {
        // Test rollback
        $this->pdo->beginTransaction();
        $stmt = $this->pdo->prepare("
            INSERT INTO `categories` (`name`, `slug`, `status`, `sort_order`, `created_at`, `updated_at`)
            VALUES ('Rollback Category', 'rollback-category-test', 'ACTIVE', 99, NOW(), NOW())
        ");
        $stmt->execute();
        $this->pdo->rollBack();

        $check = $this->pdo->query("SELECT COUNT(*) FROM `categories` WHERE `slug` = 'rollback-category-test'")->fetchColumn();
        $this->assertEquals(0, (int) $check, 'Rollback successfully reverted inserted category');

        // Test commit
        $this->pdo->beginTransaction();
        $stmt = $this->pdo->prepare("
            INSERT INTO `categories` (`name`, `slug`, `status`, `sort_order`, `created_at`, `updated_at`)
            VALUES ('Commit Category', 'commit-category-test', 'ACTIVE', 99, NOW(), NOW())
        ");
        $stmt->execute();
        $id = (int) $this->pdo->lastInsertId();
        $this->pdo->commit();

        $check = $this->pdo->query("SELECT COUNT(*) FROM `categories` WHERE `slug` = 'commit-category-test'")->fetchColumn();
        $this->assertEquals(1, (int) $check, 'Commit persisted inserted category');

        // Cleanup
        $this->pdo->exec("DELETE FROM `categories` WHERE `id` = {$id}");
    }

    public function testForeignKeyConstraintEnforcement(): void
    {
        $caught = false;
        try {
            // Inserting a product referencing non-existent seller ID 999999
            $this->pdo->exec("
                INSERT INTO `products` (`seller_id`, `category_id`, `name`, `slug`, `sku`, `price`, `stock_quantity`, `status`, `moderation_status`, `created_at`, `updated_at`)
                VALUES (999999, 1, 'Invalid FK Product', 'invalid-fk', 'SKU-FK-99', 100.00, 5, 'DRAFT', 'PENDING', NOW(), NOW())
            ");
        } catch (\PDOException $e) {
            $caught = true;
        }

        $this->assertTrue($caught, 'MySQL rejected insertion violating foreign key constraint');
    }

    public function testUniqueConstraintEnforcement(): void
    {
        $caught = false;
        try {
            // Inserting duplicate email
            $this->pdo->exec("
                INSERT INTO `users` (`name`, `email`, `password_hash`, `role`, `status`, `created_at`, `updated_at`)
                VALUES ('Dup User', 'admin@craftora.com', 'hash', 'CUSTOMER', 'ACTIVE', NOW(), NOW())
            ");
        } catch (\PDOException $e) {
            $caught = true;
        }

        $this->assertTrue($caught, 'MySQL rejected insertion violating unique email constraint');
    }
}
