<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Craftora\Core\Application;
use Craftora\Core\Config;
use Dotenv\Dotenv;

// Set project root and storage paths
$basePath = dirname(__DIR__);

// Load Environment variables
$envFile = ($env = getenv('APP_ENV')) === 'testing' ? '.env.testing' : '.env';
if (file_exists($basePath . '/' . $envFile)) {
    $dotenv = Dotenv::createImmutable($basePath, $envFile);
    $dotenv->safeLoad();
}

// Configure timezone
$timezone = Config::get('app.timezone', 'Asia/Kolkata');
date_default_timezone_set($timezone);

// Create and configure application container
$app = new Application($basePath);

return $app;
