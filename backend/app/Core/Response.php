<?php

declare(strict_types=1);

namespace Craftora\Core;

class Response
{
    private int $statusCode;
    private array $headers = [];
    private string $content;

    public function __construct(string $content = '', int $statusCode = 200, array $headers = [])
    {
        $this->content = $content;
        $this->statusCode = $statusCode;
        $this->headers = $headers;
    }

    public static function json(mixed $data, int $statusCode = 200, array $headers = []): self
    {
        $headers['Content-Type'] = 'application/json; charset=utf-8';
        $json = json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            $json = '{"success":false,"message":"JSON encoding failure"}';
            $statusCode = 500;
        }

        return new self($json, $statusCode, $headers);
    }

    public static function success(
        mixed $data = null,
        string $message = 'Operation completed successfully',
        int $statusCode = 200,
        ?array $meta = null
    ): self {
        $payload = [
            'success' => true,
            'message' => $message,
            'data' => $data ?? (object) [],
        ];

        if ($meta !== null) {
            $payload['meta'] = $meta;
        }

        return self::json($payload, $statusCode);
    }

    public static function error(
        string $message,
        string $code = 'ERROR',
        int $statusCode = 400,
        ?array $errors = null,
        ?string $requestId = null
    ): self {
        $payload = [
            'success' => false,
            'message' => $message,
            'code' => $code,
        ];

        if ($errors !== null) {
            $payload['errors'] = $errors;
        }

        if ($requestId !== null) {
            $payload['requestId'] = $requestId;
        }

        return self::json($payload, $statusCode);
    }

    public function header(string $name, string $value): self
    {
        $this->headers[$name] = $value;
        return $this;
    }

    public function setStatusCode(int $code): self
    {
        $this->statusCode = $code;
        return $this;
    }

    public function getStatusCode(): int
    {
        return $this->statusCode;
    }

    public function getHeaders(): array
    {
        return $this->headers;
    }

    public function getContent(): string
    {
        return $this->content;
    }

    public function send(): void
    {
        if (!headers_sent()) {
            http_response_code($this->statusCode);
            foreach ($this->headers as $name => $value) {
                header("{$name}: {$value}", true);
            }
        }

        echo $this->content;
    }
}
