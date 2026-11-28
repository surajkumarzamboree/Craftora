<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Config;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Helpers\SessionManager;

class CsrfMiddleware
{
    public function handle(Request $request, callable $next): Response
    {
        // Only enforce CSRF for state-modifying requests
        $method = $request->getMethod();
        if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            return $next($request);
        }

        // Exempt tests if in testing environment and requested
        if (Config::get('app.env') === 'testing' && $request->header('x-bypass-csrf') === 'true') {
            return $next($request);
        }

        $token = $request->header('x-csrf-token') ?? $request->input('_csrf_token');

        if (!SessionManager::validateCsrfToken($token)) {
            throw new AppException(
                'Invalid or missing CSRF token. Please obtain a fresh token from /api/v1/auth/csrf.',
                'CSRF_TOKEN_MISMATCH',
                403
            );
        }

        return $next($request);
    }
}
