<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum UserRole: string
{
    case ADMIN = 'ADMIN';
    case SELLER = 'SELLER';
    case CUSTOMER = 'CUSTOMER';
}
