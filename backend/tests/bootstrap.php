<?php

declare(strict_types=1);

putenv('APP_ENV=testing');
$_ENV['APP_ENV'] = 'testing';
$_SERVER['APP_ENV'] = 'testing';

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Craftora\Core\Config;
use Dotenv\Dotenv;

$basePath = dirname(__DIR__);
if (file_exists($basePath . '/.env.testing')) {
    $dotenv = Dotenv::createImmutable($basePath, '.env.testing');
    $dotenv->safeLoad();
}

Config::set('app.env', 'testing');
Config::set('app.debug', true);

// Pre-populate database configuration from config file and environment
$dbConfig = require $basePath . '/config/database.php';
foreach ($dbConfig as $k => $v) {
    Config::set('database.' . $k, $v);
}
Config::set('database.database', 'craftora');
Config::set('database.test_database', 'craftora_test');
if (!empty($_ENV['DB_PASSWORD'])) {
    Config::set('database.password', $_ENV['DB_PASSWORD']);
}

