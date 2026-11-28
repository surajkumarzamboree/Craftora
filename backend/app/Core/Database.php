<?php

declare(strict_types=1);

namespace Craftora\Core;

use PDO;
use PDOException;
use RuntimeException;

class Database
{
    private static ?PDO $instance = null;
    private static ?PDO $testInstance = null;
    private static ?string $activeDatabaseName = null;

    /**
     * Get primary PDO connection.
     */
    public static function getConnection(?string $targetDatabase = null): PDO
    {
        $isTesting = Config::get('app.env') === 'testing';

        if ($isTesting) {
            $targetDatabase = $targetDatabase ?? (string) Config::get('database.test_database', 'craftora_test');
            // Strict test safety guard: NEVER allow tests to connect to development database
            $devDb = (string) Config::get('database.database', 'craftora');
            if ($targetDatabase === $devDb) {
                throw new RuntimeException("CRITICAL SAFETY GUARD: Test suite attempted to connect to development database '{$devDb}'!");
            }

            if (self::$testInstance === null || self::$activeDatabaseName !== $targetDatabase) {
                self::$testInstance = self::createConnection($targetDatabase);
                self::$activeDatabaseName = $targetDatabase;
            }
            return self::$testInstance;
        }

        $targetDatabase = $targetDatabase ?? (string) Config::get('database.database', 'craftora');

        if (self::$instance === null || self::$activeDatabaseName !== $targetDatabase) {
            self::$instance = self::createConnection($targetDatabase);
            self::$activeDatabaseName = $targetDatabase;
        }

        return self::$instance;
    }

    /**
     * Create a fresh PDO instance.
     */
    public static function createConnection(string $database): PDO
    {
        $host = (string) Config::get('database.host', '127.0.0.1');
        $port = (int) Config::get('database.port', 3306);
        $username = (string) Config::get('database.username', 'craftora_app');
        $password = (string) Config::get('database.password', '');
        $charset = (string) Config::get('database.charset', 'utf8mb4');
        $collation = (string) Config::get('database.collation', 'utf8mb4_unicode_ci');

        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $host, $port, $database, $charset);

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        // Compatible MySQL init command across PHP 8.4, 8.5, 8.6+
        $initCommandAttr = defined('Pdo\Mysql::ATTR_INIT_COMMAND')
            ? constant('Pdo\Mysql::ATTR_INIT_COMMAND')
            : 1002;

        $options[$initCommandAttr] = "SET NAMES {$charset} COLLATE {$collation}";

        try {
            return new PDO($dsn, $username, $password, $options);
        } catch (PDOException $e) {
            throw new RuntimeException("Database connection failure: " . $e->getMessage(), (int) $e->getCode(), $e);
        }
    }

    /**
     * Execute a callback inside a database transaction with bounded deadlock retry.
     */
    public static function transaction(callable $callback, int $maxRetries = 3): mixed
    {
        $pdo = self::getConnection();
        $attempts = 0;

        while ($attempts < $maxRetries) {
            $attempts++;
            try {
                $pdo->beginTransaction();
                $result = $callback($pdo);
                $pdo->commit();
                return $result;
            } catch (PDOException $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }

                // MySQL deadlock error code 1213 (ER_LOCK_DEADLOCK) or 1205 (ER_LOCK_WAIT_TIMEOUT)
                $isDeadlock = in_array((int) $e->errorInfo[1] ?? 0, [1205, 1213], true);
                if ($isDeadlock && $attempts < $maxRetries) {
                    usleep($attempts * 50000); // Backoff 50ms, 100ms
                    continue;
                }

                throw $e;
            } catch (\Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }
        }

        throw new RuntimeException("Transaction failed after {$maxRetries} attempts.");
    }

    public static function setConnection(?PDO $pdo): void
    {
        self::$instance = $pdo;
    }

    public static function reset(): void
    {
        self::$instance = null;
        self::$testInstance = null;
        self::$activeDatabaseName = null;
    }
}
