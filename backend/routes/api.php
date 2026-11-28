<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

// 1. System & Public Marketplace APIs
require __DIR__ . '/public.php';

// 2. Authentication & Profile APIs
require __DIR__ . '/auth.php';

// 3. Customer Operations (Addresses, Cart, Checkout, Orders)
require __DIR__ . '/customer.php';

// 4. Seller Merchant Operations (Profile, Products, Orders, Reports)
require __DIR__ . '/seller.php';

// 5. Administrator Operations (Platform Oversight, Moderation, Reports)
require __DIR__ . '/admin.php';
