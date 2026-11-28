<?php

declare(strict_types=1);

namespace Craftora\Tests;

use Craftora\Core\Application;
use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Helpers\SessionManager;
use Exception;

abstract class TestCase
{
    protected ?Application $app = null;

    protected function setUp(): void
    {
        SessionManager::destroy();
        $this->app = new Application(dirname(__DIR__));
    }

    protected function tearDown(): void
    {
        SessionManager::destroy();
    }

    protected function request(
        string $method,
        string $uri,
        array $body = [],
        array $headers = [],
        array $files = [],
        array $cookies = []
    ): Response {
        $headers['x-bypass-csrf'] = 'true'; // Allow tests to execute requests without manual CSRF handshake unless testing CSRF
        $req = new Request($method, $uri, $headers, [], $body, $files, $cookies, [
            'REQUEST_METHOD' => $method,
            'REQUEST_URI' => $uri,
            'REMOTE_ADDR' => '127.0.0.1',
        ]);

        return $this->app->handle($req);
    }

    protected function assert(bool $condition, string $message = 'Assertion failed'): void
    {
        if (!$condition) {
            throw new Exception($message);
        }
    }

    protected function assertEquals(mixed $expected, mixed $actual, string $message = ''): void
    {
        if ($expected !== $actual) {
            $msg = $message ?: sprintf("Failed asserting that %s matches expected %s.", var_export($actual, true), var_export($expected, true));
            throw new Exception($msg);
        }
    }

    protected function assertTrue(mixed $actual, string $message = ''): void
    {
        $this->assertEquals(true, $actual, $message ?: 'Failed asserting that value is true.');
    }

    protected function assertFalse(mixed $actual, string $message = ''): void
    {
        $this->assertEquals(false, $actual, $message ?: 'Failed asserting that value is false.');
    }

    protected function assertNull(mixed $actual, string $message = ''): void
    {
        $this->assertEquals(null, $actual, $message ?: 'Failed asserting that value is null.');
    }

    protected function assertNotNull(mixed $actual, string $message = ''): void
    {
        if ($actual === null) {
            throw new Exception($message ?: 'Failed asserting that value is not null.');
        }
    }

    protected function assertStringContains(string $needle, string $haystack, string $message = ''): void
    {
        if (!str_contains($haystack, $needle)) {
            $msg = $message ?: sprintf("Failed asserting that string contains '%s'.", $needle);
            throw new Exception($msg);
        }
    }
}
