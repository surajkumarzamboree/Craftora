<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum ProductModerationStatus: string
{
    case PENDING = 'PENDING';
    case APPROVED = 'APPROVED';
    case REJECTED = 'REJECTED';
}
