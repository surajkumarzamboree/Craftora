<?php

declare(strict_types=1);

namespace Craftora\Helpers;

use Craftora\Core\Config;

class SessionManager
{
    private static bool $started = false;

    public static function start(): void
    {
        if (self::$started || session_status() === PHP_SESSION_ACTIVE) {
            self::$started = true;
            return;
        }

        $sessionName = (string) Config::get('session.name', 'craftora_session');
        $lifetime = (int) Config::get('session.lifetime', 7200);
        $secure = (bool) Config::get('session.secure', false);
        $httpOnly = (bool) Config::get('session.http_only', true);
        $sameSite = (string) Config::get('session.same_site', 'Lax');
        $savePath = (string) Config::get('session.save_path', dirname(__DIR__, 2) . '/storage/sessions');

        if (!is_dir($savePath)) {
            @mkdir($savePath, 0755, true);
        }

        ini_set('session.save_path', $savePath);
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.use_trans_sid', '0');

        session_name($sessionName);

        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path' => '/',
            'domain' => '',
            'secure' => $secure,
            'httponly' => $httpOnly,
            'samesite' => $sameSite,
        ]);

        session_start();
        self::$started = true;

        // Check idle session expiry
        if (isset($_SESSION['_last_activity']) && (time() - $_SESSION['_last_activity'] > $lifetime)) {
            self::destroy();
            session_start();
        }

        $_SESSION['_last_activity'] = time();
    }

    public static function regenerate(): void
    {
        self::start();
        session_regenerate_id(true);
        $_SESSION['_last_activity'] = time();
    }

    public static function destroy(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            $_SESSION = [];
            if (ini_get("session.use_cookies")) {
                $params = session_get_cookie_params();
                setcookie(
                    session_name(),
                    '',
                    time() - 42000,
                    $params["path"],
                    $params["domain"],
                    $params["secure"],
                    $params["httponly"]
                );
            }
            session_destroy();
            self::$started = false;
        }
    }

    public static function loginUser(array $user): void
    {
        self::start();
        self::regenerate();

        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['user_role'] = $user['role'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_status'] = $user['status'];
        $_SESSION['_last_activity'] = time();
    }

    public static function logout(): void
    {
        self::destroy();
    }

    public static function isAuthenticated(): bool
    {
        self::start();
        return !empty($_SESSION['user_id']);
    }

    public static function getUserId(): ?int
    {
        self::start();
        return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
    }

    public static function getUserRole(): ?string
    {
        self::start();
        return $_SESSION['user_role'] ?? null;
    }

    public static function getUser(): ?array
    {
        self::start();
        if (!self::isAuthenticated()) {
            return null;
        }

        return [
            'id' => $_SESSION['user_id'],
            'role' => $_SESSION['user_role'],
            'email' => $_SESSION['user_email'],
            'name' => $_SESSION['user_name'],
            'status' => $_SESSION['user_status'],
        ];
    }

    public static function getCsrfToken(): string
    {
        self::start();
        if (empty($_SESSION['_csrf_token'])) {
            $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['_csrf_token'];
    }

    public static function validateCsrfToken(?string $token): bool
    {
        self::start();
        if ($token === null || empty($_SESSION['_csrf_token'])) {
            return false;
        }

        return hash_equals($_SESSION['_csrf_token'], $token);
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        self::start();
        return $_SESSION[$key] ?? $default;
    }

    public static function set(string $key, mixed $value): void
    {
        self::start();
        $_SESSION[$key] = $value;
    }
}
