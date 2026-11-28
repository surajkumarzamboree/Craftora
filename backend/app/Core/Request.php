<?php

declare(strict_types=1);

namespace Craftora\Core;

class Request
{
    private string $method;
    private string $uri;
    private string $path;
    private array $headers;
    private array $queryParams;
    private array $body;
    private array $files;
    private array $cookies;
    private array $server;
    private ?string $rawBody;
    private string $requestId;
    private array $attributes = [];

    public function __construct(
        string $method,
        string $uri,
        array $headers = [],
        array $queryParams = [],
        array $body = [],
        array $files = [],
        array $cookies = [],
        array $server = [],
        ?string $rawBody = null
    ) {
        $this->method = strtoupper($method);
        $this->uri = $uri;
        $this->path = parse_url($uri, PHP_URL_PATH) ?? '/';
        $this->headers = $this->normalizeHeaders($headers);
        $this->queryParams = $queryParams;
        $this->body = $body;
        $this->files = $files;
        $this->cookies = $cookies;
        $this->server = $server;
        $this->rawBody = $rawBody;
        $this->requestId = $this->headers['x-request-id'] ?? bin2hex(random_bytes(16));
    }

    public static function capture(): self
    {
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $name = str_replace('_', '-', strtolower(substr($key, 5)));
                $headers[$name] = $value;
            } elseif (in_array($key, ['CONTENT_TYPE', 'CONTENT_LENGTH'], true)) {
                $name = str_replace('_', '-', strtolower($key));
                $headers[$name] = $value;
            }
        }

        $rawBody = file_get_contents('php://input');
        $body = [];

        $contentType = $headers['content-type'] ?? '';
        if (str_contains($contentType, 'application/json')) {
            $decoded = json_decode($rawBody ?: '{}', true);
            if (is_array($decoded)) {
                $body = $decoded;
            }
        } elseif (!empty($_POST)) {
            $body = $_POST;
        }

        return new self(
            $_SERVER['REQUEST_METHOD'] ?? 'GET',
            $_SERVER['REQUEST_URI'] ?? '/',
            $headers,
            $_GET,
            $body,
            $_FILES,
            $_COOKIE,
            $_SERVER,
            $rawBody ?: null
        );
    }

    private function normalizeHeaders(array $headers): array
    {
        $normalized = [];
        foreach ($headers as $key => $value) {
            $normalized[strtolower((string) $key)] = $value;
        }
        return $normalized;
    }

    public function getMethod(): string
    {
        return $this->method;
    }

    public function getUri(): string
    {
        return $this->uri;
    }

    public function getPath(): string
    {
        return $this->path;
    }

    public function getRequestId(): string
    {
        return $this->requestId;
    }

    public function header(string $key, ?string $default = null): ?string
    {
        return $this->headers[strtolower($key)] ?? $default;
    }

    public function getHeaders(): array
    {
        return $this->headers;
    }

    public function query(?string $key = null, mixed $default = null): mixed
    {
        if ($key === null) {
            return $this->queryParams;
        }
        return $this->queryParams[$key] ?? $default;
    }

    public function input(?string $key = null, mixed $default = null): mixed
    {
        if ($key === null) {
            return array_merge($this->queryParams, $this->body);
        }
        return $this->body[$key] ?? $this->queryParams[$key] ?? $default;
    }

    public function getBody(): array
    {
        return $this->body;
    }

    public function getRawBody(): ?string
    {
        return $this->rawBody;
    }

    public function file(string $key): ?array
    {
        return $this->files[$key] ?? null;
    }

    public function getFiles(): array
    {
        return $this->files;
    }

    public function cookie(string $key, ?string $default = null): ?string
    {
        return $this->cookies[$key] ?? $default;
    }

    public function getClientIp(): string
    {
        $ipSources = ['HTTP_X_FORWARDED_FOR', 'HTTP_CLIENT_IP', 'REMOTE_ADDR'];
        foreach ($ipSources as $source) {
            if (!empty($this->server[$source])) {
                $ips = explode(',', (string) $this->server[$source]);
                return trim($ips[0]);
            }
        }
        return '127.0.0.1';
    }

    public function getUserAgent(): string
    {
        return (string) ($this->server['HTTP_USER_AGENT'] ?? 'Unknown');
    }

    public function setAttribute(string $key, mixed $value): void
    {
        $this->attributes[$key] = $value;
    }

    public function getAttribute(string $key, mixed $default = null): mixed
    {
        return $this->attributes[$key] ?? $default;
    }
}
