<?php

declare(strict_types=1);

namespace Craftora\Exceptions;

class NotFoundException extends AppException
{
    public function __construct(string $message = 'The requested resource was not found', string $errorCode = 'RESOURCE_NOT_FOUND')
    {
        parent::__construct($message, $errorCode, 404);
    }
}
