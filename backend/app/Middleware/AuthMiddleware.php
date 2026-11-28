<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Database;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AuthenticationException;
use Craftora\Exceptions\AuthorizationException;
use Craftora\Helpers\SessionManager;
use PDO;

class AuthMiddleware
{
    public function handle(Request $request, callable $next): Response
    {
        SessionManager::start();

        if (!SessionManager::isAuthenticated()) {
            throw new AuthenticationException('Authentication required to access this resource.');
        }

        $userId = SessionManager::getUserId();

        // Revalidate user directly in database to ensure user is active and not suspended
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT `id`, `name`, `email`, `phone`, `role`, `status` FROM `users` WHERE `id` = :id AND `deleted_at` IS NULL");
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            SessionManager::logout();
            throw new AuthenticationException('User account no longer exists.');
        }

        if ($user['status'] === 'SUSPENDED') {
            SessionManager::logout();
            throw new AuthorizationException('Account has been suspended. Please contact platform support.');
        }

        if ($user['status'] !== 'ACTIVE') {
            SessionManager::logout();
            throw new AuthorizationException('Account is not active.');
        }

        // Attach authenticated user to request
        $request->setAttribute('user', $user);

        return $next($request);
    }
}
