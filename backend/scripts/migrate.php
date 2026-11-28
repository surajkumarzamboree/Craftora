<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap/app.php';

use Craftora\Core\Database;
use Craftora\Core\Config;

echo "=== Craftora Database Migration Runner ===" . PHP_EOL;

$targetDb = null;
foreach ($argv as $arg) {
    if (str_starts_with($arg, '--database=')) {
        $targetDb = substr($arg, 11);
    } elseif ($arg === '--test') {
        $targetDb = Config::get('database.test_database', 'craftora_test');
    }
}

try {
    $pdo = Database::getConnection($targetDb);
    $activeDb = $targetDb ?? Config::get('database.database', 'craftora');
    echo "Connected to database: {$activeDb}" . PHP_EOL;

    // Ensure migrations table exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `migrations` (
            `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            `migration` VARCHAR(255) NOT NULL UNIQUE,
            `batch` INT UNSIGNED NOT NULL DEFAULT 1,
            `executed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    // Get executed migrations
    $stmt = $pdo->query("SELECT `migration` FROM `migrations`");
    $executed = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Get next batch number
    $batchStmt = $pdo->query("SELECT COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`");
    $batch = (int) $batchStmt->fetchColumn();

    $migrationsDir = dirname(__DIR__) . '/database/migrations';
    $files = glob($migrationsDir . '/*.sql');
    sort($files);

    $migratedCount = 0;

    foreach ($files as $file) {
        $filename = basename($file);
        if (in_array($filename, $executed, true)) {
            continue;
        }

        echo "Migrating: {$filename}... ";
        $sql = file_get_contents($file);

        // Execute migration SQL
        $pdo->exec($sql);

        // Record in migrations table
        $insStmt = $pdo->prepare("INSERT INTO `migrations` (`migration`, `batch`) VALUES (:migration, :batch)");
        $insStmt->execute([
            'migration' => $filename,
            'batch' => $batch,
        ]);

        echo "DONE" . PHP_EOL;
        $migratedCount++;
    }

    if ($migratedCount === 0) {
        echo "Nothing to migrate. All migrations are up to date." . PHP_EOL;
    } else {
        echo "Successfully executed {$migratedCount} migration(s) in batch {$batch}." . PHP_EOL;
    }

    exit(0);
} catch (\Throwable $e) {
    fwrite(STDERR, "Migration Error: " . $e->getMessage() . PHP_EOL);
    exit(1);
}
