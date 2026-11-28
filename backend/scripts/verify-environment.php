<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap/app.php';

use Craftora\Core\Config;
use Craftora\Core\Database;

echo "========================================================" . PHP_EOL;
echo "  CRAFTORA — ENVIRONMENT & DEPENDENCY VERIFICATION" . PHP_EOL;
echo "========================================================" . PHP_EOL . PHP_EOL;

$allPassed = true;

// 1. PHP Version
$phpVersion = PHP_VERSION;
$phpPass = version_compare($phpVersion, '8.4.0', '>=');
echo sprintf("[%s] PHP Version: %s (Required: >= 8.4.0)\n", $phpPass ? 'PASS' : 'FAIL', $phpVersion);
if (!$phpPass) $allPassed = false;

// 2. PHP Extensions
$requiredExtensions = [
    'pdo' => 'PDO',
    'pdo_mysql' => 'PDO MySQL Driver',
    'mysqli' => 'MySQLi Driver',
    'mbstring' => 'Multibyte String',
    'openssl' => 'OpenSSL Cryptography',
    'curl' => 'Client URL Library (cURL)',
    'fileinfo' => 'File Information (MIME validation)',
    'gd' => 'GD Graphics Library',
    'zip' => 'Zip Archive Support',
    'intl' => 'Internationalization (intl)',
    'dom' => 'Document Object Model (DOM)',
    'xml' => 'XML Parser',
    'xmlwriter' => 'XMLWriter',
    'json' => 'JavaScript Object Notation (JSON)',
    'session' => 'Session Management',
];

echo PHP_EOL . "--- PHP Extension Verification ---" . PHP_EOL;
foreach ($requiredExtensions as $ext => $desc) {
    $loaded = extension_loaded($ext);
    echo sprintf("  [%s] %s (%s)\n", $loaded ? 'PASS' : 'FAIL', $desc, $ext);
    if (!$loaded) $allPassed = false;
}

// 3. Filesystem Permissions
echo PHP_EOL . "--- Storage Permissions ---" . PHP_EOL;
$storageDirs = [
    dirname(__DIR__) . '/storage/logs',
    dirname(__DIR__) . '/storage/uploads',
    dirname(__DIR__) . '/storage/uploads/products',
    dirname(__DIR__) . '/storage/uploads/categories',
    dirname(__DIR__) . '/storage/uploads/sellers',
    dirname(__DIR__) . '/storage/cache',
    dirname(__DIR__) . '/storage/sessions',
];

foreach ($storageDirs as $dir) {
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $writable = is_writable($dir);
    echo sprintf("  [%s] Writable: %s\n", $writable ? 'PASS' : 'FAIL', basename($dir));
    if (!$writable) $allPassed = false;
}

// 4. Port 8080 Check
echo PHP_EOL . "--- Port Allocation ---" . PHP_EOL;
$port = (int) Config::get('app.port', 8080);
$socket = @fsockopen('127.0.0.1', $port, $errno, $errstr, 1);
if ($socket) {
    fclose($socket);
    echo sprintf("  [WARN] Port %d is currently occupied by another process.\n", $port);
} else {
    echo sprintf("  [PASS] Port %d is free and ready for Craftora Backend.\n", $port);
}

// 5. Database Connectivity
echo PHP_EOL . "--- Database Connectivity ---" . PHP_EOL;
$dbHost = Config::get('database.host', '127.0.0.1');
$dbPort = Config::get('database.port', 3306);
$dbUser = Config::get('database.username', 'craftora_app');
$dbPass = Config::get('database.password', '');
$dbName = Config::get('database.database', 'craftora');
$testDbName = Config::get('database.test_database', 'craftora_test');

echo sprintf("  Target: %s:%d | User: %s\n", $dbHost, $dbPort, $dbUser);

try {
    $pdo = Database::createConnection($dbName);
    echo sprintf("  [PASS] Successfully connected to primary database '%s'\n", $dbName);
} catch (\Throwable $e) {
    echo sprintf("  [FAIL] Failed connecting to primary database '%s': %s\n", $dbName, $e->getMessage());
    $allPassed = false;
}

try {
    $testPdo = Database::createConnection($testDbName);
    echo sprintf("  [PASS] Successfully connected to test database '%s'\n", $testDbName);
} catch (\Throwable $e) {
    echo sprintf("  [FAIL] Failed connecting to test database '%s': %s\n", $testDbName, $e->getMessage());
    $allPassed = false;
}

echo PHP_EOL . "========================================================" . PHP_EOL;
if ($allPassed) {
    echo "  ALL CHECKS PASSED: Environment is ready for Craftora!" . PHP_EOL;
} else {
    echo "  SOME CHECKS FAILED: Review the diagnostics above." . PHP_EOL;
}
echo "========================================================" . PHP_EOL;

exit($allPassed ? 0 : 1);
