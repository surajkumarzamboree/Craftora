<?php

declare(strict_types=1);

use function Craftora\Helpers\env;

$originsString = env('CORS_ALLOWED_ORIGINS', 'http://localhost:4000,http://localhost:4001,http://localhost:4002,http://localhost:4005,http://localhost:4010');
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', (string) $originsString))));

return [
    'allowed_origins' => $allowedOrigins,
    'allowed_methods' => ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    'allowed_headers' => ['Content-Type', 'X-Requested-With', 'X-CSRF-Token', 'X-Idempotency-Key', 'Accept', 'Origin'],
    'exposed_headers' => ['X-Request-Id', 'X-CSRF-Token'],
    'allow_credentials' => true,
    'max_age' => 86400,
];
