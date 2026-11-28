<?php

declare(strict_types=1);

use function Craftora\Helpers\env;

return [
    'name' => env('APP_NAME', 'Craftora'),
    'env' => env('APP_ENV', 'local'),
    'debug' => (bool) env('APP_DEBUG', true),
    'url' => env('APP_URL', 'http://localhost:8080'),
    'host' => env('APP_HOST', 'localhost'),
    'port' => (int) env('APP_PORT', 8080),
    'timezone' => env('APP_TIMEZONE', 'Asia/Kolkata'),
    'log_level' => env('LOG_LEVEL', 'debug'),
    'low_stock_threshold' => (int) env('LOW_STOCK_THRESHOLD', 5),
    'rate_limit_attempts' => (int) env('RATE_LIMIT_LOGIN_ATTEMPTS', 5),
    'rate_limit_window' => (int) env('RATE_LIMIT_LOGIN_WINDOW', 900),
];
