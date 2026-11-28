<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

use Exception;

class AppException extends Exception
{
    protected string $errorCode;
    protected int $statusCode;
    protected ?array $errors;

    public function __construct(
        string $message = 'An application error occurred',
        string $errorCode = 'APP_ERROR',
        int $statusCode = 400,
        ?array $errors = null,
        ?\Throwable $previous = null
    ) {
        parent::__construct($message, $statusCode, $previous);
        $this->errorCode = $errorCode;
        $this->statusCode = $statusCode;
        $this->errors = $errors;
    }

    public function getErrorCode(): string
    {
        return $this->errorCode;
    }

    public function getStatusCode(): int
    {
        return $this->statusCode;
    }

    public function getErrors(): ?array
    {
        return $this->errors;
    }
}
