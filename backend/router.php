<?php

declare(strict_types=1);

/**
 * Craftora PHP Built-in Server Router
 * Used by: php -S 127.0.0.1:8080 -t public router.php
 */

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$publicDir = __DIR__ . '/public';
$filePath = $publicDir . $uri;

// 1. Strict security block against hidden files, .env, and sensitive directories
if (
    str_contains($uri, '/.') ||
    str_contains($uri, '.env') ||
    str_contains($uri, 'storage/logs') ||
    str_contains($uri, 'composer.')
) {
    http_response_code(403);
    echo 'Access Forbidden';
    exit;
}

// 2. Block direct execution of any uploaded script file
if (str_starts_with($uri, '/uploads/') && (str_ends_with($uri, '.php') || str_ends_with($uri, '.phtml') || str_ends_with($uri, '.phar'))) {
    http_response_code(403);
    echo 'Forbidden file execution';
    exit;
}

// 3. Serve existing static file in public directory if it exists and is not PHP
if ($uri !== '/' && file_exists($filePath) && !is_dir($filePath)) {
    $extension = pathinfo($filePath, PATHINFO_EXTENSION);
    if (in_array(strtolower($extension), ['php', 'phtml', 'phar'], true)) {
        http_response_code(403);
        echo 'Access Forbidden';
        exit;
    }
    return false; // Let PHP built-in server serve the static file directly
}

// 4. Dispatch all API and dynamic requests through public/index.php
require $publicDir . '/index.php';
