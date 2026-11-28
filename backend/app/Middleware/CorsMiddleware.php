<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Config;
use Craftora\Core\Request;
use Craftora\Core\Response;

class CorsMiddleware
{
    public function handle(Request $request, callable $next): Response
    {
        $origin = $request->header('origin');
        $allowedOrigins = (array) Config::get('cors.allowed_origins', []);
        $allowedMethods = implode(', ', (array) Config::get('cors.allowed_methods', ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS']));
        $allowedHeaders = implode(', ', (array) Config::get('cors.allowed_headers', ['Content-Type', 'X-Requested-With', 'X-CSRF-Token', 'X-Idempotency-Key']));
        $exposedHeaders = implode(', ', (array) Config::get('cors.exposed_headers', ['X-Request-Id', 'X-CSRF-Token']));

        $isAllowedOrigin = $origin !== null && in_array($origin, $allowedOrigins, true);

        // Handle preflight OPTIONS request
        if ($request->getMethod() === 'OPTIONS') {
            $response = new Response('', 204);
            if ($isAllowedOrigin) {
                $response->header('Access-Control-Allow-Origin', $origin)
                         ->header('Access-Control-Allow-Credentials', 'true')
                         ->header('Vary', 'Origin');
            }
            $response->header('Access-Control-Allow-Methods', $allowedMethods)
                     ->header('Access-Control-Allow-Headers', $allowedHeaders)
                     ->header('Access-Control-Max-Age', '86400');

            return $response;
        }

        /** @var Response $response */
        $response = $next($request);

        if ($isAllowedOrigin) {
            $response->header('Access-Control-Allow-Origin', $origin)
                     ->header('Access-Control-Allow-Credentials', 'true')
                     ->header('Vary', 'Origin');
        }

        $response->header('Access-Control-Expose-Headers', $exposedHeaders)
                 ->header('X-Content-Type-Options', 'nosniff')
                 ->header('X-Frame-Options', 'DENY')
                 ->header('X-XSS-Protection', '1; mode=block')
                 ->header('Referrer-Policy', 'strict-origin-when-cross-origin');

        return $response;
    }
}
