<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum SellerVerificationStatus: string
{
    case PENDING = 'PENDING';
    case APPROVED = 'APPROVED';
    case REJECTED = 'REJECTED';
}
