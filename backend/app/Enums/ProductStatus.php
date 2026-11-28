<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum ProductStatus: string
{
    case DRAFT = 'DRAFT';
    case ACTIVE = 'ACTIVE';
    case INACTIVE = 'INACTIVE';
}
