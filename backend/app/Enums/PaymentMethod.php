<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum PaymentMethod: string
{
    case CASH_ON_DELIVERY = 'CASH_ON_DELIVERY';
    case DEMO_ONLINE = 'DEMO_ONLINE';
}
