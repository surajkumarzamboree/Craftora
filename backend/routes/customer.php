<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

use Craftora\Controllers\Customer\AddressController;
use Craftora\Controllers\Customer\CartController;
use Craftora\Controllers\Customer\CheckoutController;
use Craftora\Controllers\Customer\CustomerOrderController;
use Craftora\Middleware\AuthMiddleware;
use Craftora\Middleware\CsrfMiddleware;
use Craftora\Middleware\CustomerMiddleware;

// Customer Addresses
$router->group(['prefix' => '/api/v1/customer/addresses', 'middleware' => [AuthMiddleware::class, CustomerMiddleware::class]], function ($router) {
    $router->get('', [AddressController::class, 'index']);
    $router->post('', [AddressController::class, 'store'], [CsrfMiddleware::class]);
    $router->patch('/{id:\d+}', [AddressController::class, 'update'], [CsrfMiddleware::class]);
    $router->delete('/{id:\d+}', [AddressController::class, 'destroy'], [CsrfMiddleware::class]);
    $router->patch('/{id:\d+}/default', [AddressController::class, 'setDefault'], [CsrfMiddleware::class]);
});

// Shopping Cart
$router->group(['prefix' => '/api/v1/cart', 'middleware' => [AuthMiddleware::class, CustomerMiddleware::class]], function ($router) {
    $router->get('', [CartController::class, 'index']);
    $router->post('/items', [CartController::class, 'store'], [CsrfMiddleware::class]);
    $router->patch('/items/{productId:\d+}', [CartController::class, 'update'], [CsrfMiddleware::class]);
    $router->delete('/items/{productId:\d+}', [CartController::class, 'destroy'], [CsrfMiddleware::class]);
    $router->delete('', [CartController::class, 'clear'], [CsrfMiddleware::class]);
});

// Checkout
$router->group(['prefix' => '/api/v1/checkout', 'middleware' => [AuthMiddleware::class, CustomerMiddleware::class]], function ($router) {
    $router->post('/preview', [CheckoutController::class, 'preview']);
    $router->post('/place-order', [CheckoutController::class, 'placeOrder'], [CsrfMiddleware::class]);
});

// Customer Orders
$router->group(['prefix' => '/api/v1/customer/orders', 'middleware' => [AuthMiddleware::class, CustomerMiddleware::class]], function ($router) {
    $router->get('', [CustomerOrderController::class, 'index']);
    $router->get('/{id:\d+}', [CustomerOrderController::class, 'show']);
    $router->get('/{id:\d+}/history', [CustomerOrderController::class, 'history']);
    $router->post('/{id:\d+}/cancel', [CustomerOrderController::class, 'cancel'], [CsrfMiddleware::class]);
});
