<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap/app.php';

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Database\Seeders\DatabaseSeeder;

echo "=== Craftora Database Seeder Runner ===" . PHP_EOL;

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

    $seeder = new DatabaseSeeder($pdo);
    $seeder->run();

    exit(0);
} catch (\Throwable $e) {
    fwrite(STDERR, "Seeder Error: " . $e->getMessage() . PHP_EOL);
    exit(1);
}
