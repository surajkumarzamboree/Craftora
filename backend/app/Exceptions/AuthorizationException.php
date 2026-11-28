<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class AuthorizationException extends AppException
{
    public function __construct(string $message = 'Access forbidden for current role', string $errorCode = 'FORBIDDEN')
    {
        parent::__construct($message, $errorCode, 403);
    }
}
