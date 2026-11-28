<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap/app.php';

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Repositories\UserRepository;

echo "=== Craftora Administrator Account Provisioning ===" . PHP_EOL;

$adminName = Config::get('app.admin_name', 'Craftora Administrator');
$adminEmail = Config::get('app.admin_email', 'admin@craftora.com');
$adminPassword = Config::get('app.admin_password', 'Admin@Craftora2026!');

if (empty($adminEmail) || empty($adminPassword)) {
    echo "Please provide ADMIN_EMAIL and ADMIN_PASSWORD in your .env configuration." . PHP_EOL;
    exit(1);
}

try {
    $userRepo = new UserRepository();
    $existing = $userRepo->findByEmail($adminEmail);

    if ($existing) {
        if ($existing['role'] === 'ADMIN') {
            echo "Administrator account with email '{$adminEmail}' already exists (ID: {$existing['id']})." . PHP_EOL;
            exit(0);
        } else {
            echo "Error: An account with email '{$adminEmail}' exists with role '{$existing['role']}'." . PHP_EOL;
            exit(1);
        }
    }

    $hash = password_hash($adminPassword, PASSWORD_DEFAULT);
    $id = $userRepo->create([
        'name' => $adminName,
        'email' => $adminEmail,
        'password_hash' => $hash,
        'phone' => '+919876543210',
        'role' => 'ADMIN',
        'status' => 'ACTIVE',
    ]);

    echo "Administrator created successfully! ID: {$id} | Email: {$adminEmail}" . PHP_EOL;
    exit(0);
} catch (\Throwable $e) {
    fwrite(STDERR, "Admin provisioning error: " . $e->getMessage() . PHP_EOL);
    exit(1);
}
