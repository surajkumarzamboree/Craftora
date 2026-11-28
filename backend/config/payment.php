<?php

declare(strict_types=1);

use function Craftora\Helpers\env;

return [
    'mode' => env('PAYMENT_MODE', 'demo'),
    'currency' => env('CURRENCY', 'INR'),
    'default_shipping_amount' => (float) env('DEFAULT_SHIPPING_AMOUNT', 0),
    'supported_methods' => ['CASH_ON_DELIVERY', 'DEMO_ONLINE'],
];
