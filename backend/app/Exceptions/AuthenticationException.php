<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class AuthenticationException extends AppException
{
    public function __construct(string $message = 'Authentication required', string $errorCode = 'UNAUTHENTICATED')
    {
        parent::__construct($message, $errorCode, 401);
    }
}
