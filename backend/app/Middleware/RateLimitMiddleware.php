<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Config;
use Craftora\Core\Database;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use PDO;

class RateLimitMiddleware
{
    public function handle(Request $request, callable $next): Response
    {
        // Don't rate limit in testing or local environment for smooth audit/dev runs
        if (in_array(Config::get('app.env'), ['testing', 'local'], true)) {
            return $next($request);
        }

        $maxAttempts = (int) Config::get('app.rate_limit_attempts', 5);
        $windowSeconds = (int) Config::get('app.rate_limit_window', 900); // 15 minutes

        $ip = $request->getClientIp();
        $path = $request->getPath();
        $key = 'rate:' . hash('sha256', $ip . '|' . $path);
        $now = time();

        try {
            $pdo = Database::getConnection();

            // Clean expired records occasionally (1% probability)
            if (random_int(1, 100) === 1) {
                $delStmt = $pdo->prepare("DELETE FROM `rate_limits` WHERE `reset_at` < :now");
                $delStmt->execute(['now' => $now]);
            }

            // Check or insert rate limit
            $stmt = $pdo->prepare("SELECT `hits`, `reset_at` FROM `rate_limits` WHERE `rate_key` = :key");
            $stmt->execute(['key' => $key]);
            $record = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($record) {
                if ($record['reset_at'] < $now) {
                    // Window expired, reset
                    $upStmt = $pdo->prepare("UPDATE `rate_limits` SET `hits` = 1, `reset_at` = :reset WHERE `rate_key` = :key");
                    $upStmt->execute(['reset' => $now + $windowSeconds, 'key' => $key]);
                } else {
                    if ((int) $record['hits'] >= $maxAttempts) {
                        $retryAfter = (int) $record['reset_at'] - $now;
                        $response = Response::error(
                            "Too many requests. Please wait {$retryAfter} seconds before trying again.",
                            'RATE_LIMIT_EXCEEDED',
                            429
                        );
                        $response->header('Retry-After', (string) $retryAfter);
                        return $response;
                    }

                    $upStmt = $pdo->prepare("UPDATE `rate_limits` SET `hits` = `hits` + 1 WHERE `rate_key` = :key");
                    $upStmt->execute(['key' => $key]);
                }
            } else {
                $insStmt = $pdo->prepare("INSERT INTO `rate_limits` (`rate_key`, `hits`, `reset_at`) VALUES (:key, 1, :reset)");
                $insStmt->execute(['key' => $key, 'reset' => $now + $windowSeconds]);
            }
        } catch (\Throwable) {
            // Do not block application if rate limit storage table experiences transient issue
        }

        return $next($request);
    }
}
