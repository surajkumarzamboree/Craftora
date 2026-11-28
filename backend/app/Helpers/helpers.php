<?php

declare(strict_types=1);

namespace Craftora\Helpers;

if (!function_exists('Craftora\Helpers\env')) {
    /**
     * Get environment variable with fallback.
     */
    function env(string $key, mixed $default = null): mixed
    {
        $val = $_ENV[$key] ?? $_SERVER[$key] ?? getenv($key);
        if ($val === false || $val === null) {
            return $default;
        }

        return match (strtolower((string) $val)) {
            'true', '(true)' => true,
            'false', '(false)' => false,
            'empty', '(empty)' => '',
            'null', '(null)' => null,
            default => $val,
        };
    }
}
