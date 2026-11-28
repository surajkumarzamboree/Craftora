<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AuthorizationException;

class AdminMiddleware
{
    private AuthMiddleware $auth;

    public function __construct(AuthMiddleware $auth)
    {
        $this->auth = $auth;
    }

    public function handle(Request $request, callable $next): Response
    {
        return $this->auth->handle($request, function (Request $req) use ($next) {
            $user = $req->getAttribute('user');
            if (($user['role'] ?? null) !== 'ADMIN') {
                throw new AuthorizationException('Access restricted to platform administrators only.');
            }
            return $next($req);
        });
    }
}
