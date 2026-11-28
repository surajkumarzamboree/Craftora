<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class ConflictException extends AppException
{
    public function __construct(string $message = 'Resource conflict or duplicate detected', string $errorCode = 'CONFLICT')
    {
        parent::__construct($message, $errorCode, 409);
    }
}
