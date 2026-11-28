<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Database;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AuthorizationException;
use PDO;

class SellerMiddleware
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
            if (($user['role'] ?? null) !== 'SELLER') {
                throw new AuthorizationException('Access restricted to seller accounts only.');
            }

            // Load seller profile
            $pdo = Database::getConnection();
            $stmt = $pdo->prepare("SELECT * FROM `seller_profiles` WHERE `user_id` = :user_id");
            $stmt->execute(['user_id' => $user['id']]);
            $profile = $stmt->fetch(PDO::FETCH_ASSOC);

            $req->setAttribute('seller_profile', $profile ?: null);

            return $next($req);
        });
    }
}
