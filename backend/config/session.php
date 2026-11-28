<?php

declare(strict_types=1);

use function Craftora\Helpers\env;

return [
    'name' => env('SESSION_NAME', 'craftora_session'),
    'lifetime' => (int) env('SESSION_LIFETIME', 7200),
    'secure' => (bool) env('SESSION_SECURE', false),
    'http_only' => (bool) env('SESSION_HTTP_ONLY', true),
    'same_site' => env('SESSION_SAME_SITE', 'Lax'),
    'save_path' => dirname(__DIR__) . '/storage/sessions',
];
