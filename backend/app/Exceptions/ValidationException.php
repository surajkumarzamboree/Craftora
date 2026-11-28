<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class ValidationException extends AppException
{
    public function __construct(
        array $errors,
        string $message = 'Validation failed',
        string $errorCode = 'VALIDATION_ERROR'
    ) {
        parent::__construct($message, $errorCode, 422, $errors);
    }
}
