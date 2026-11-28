<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class BusinessException extends AppException
{
    public function __construct(string $message, string $errorCode = 'BUSINESS_RULE_VIOLATION', int $statusCode = 422, ?array $errors = null)
    {
        parent::__construct($message, $errorCode, $statusCode, $errors);
    }
}
