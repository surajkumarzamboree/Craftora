<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

use Craftora\Controllers\Seller\SellerDashboardController;
use Craftora\Controllers\Seller\SellerOrderController;
use Craftora\Controllers\Seller\SellerProductController;
use Craftora\Controllers\Seller\SellerProductImageController;
use Craftora\Controllers\Seller\SellerProfileController;
use Craftora\Controllers\Seller\SellerReportController;
use Craftora\Middleware\ApprovedSellerMiddleware;
use Craftora\Middleware\AuthMiddleware;
use Craftora\Middleware\CsrfMiddleware;
use Craftora\Middleware\SellerMiddleware;

// Seller Profile (Accessible by all sellers, including pending verification)
$router->group(['prefix' => '/api/v1/seller/profile', 'middleware' => [AuthMiddleware::class, SellerMiddleware::class]], function ($router) {
    $router->get('', [SellerProfileController::class, 'show']);
    $router->patch('', [SellerProfileController::class, 'update'], [CsrfMiddleware::class]);
    $router->post('/logo', [SellerProfileController::class, 'uploadLogo'], [CsrfMiddleware::class]);
});

// Approved Seller Operations (Products, Orders, Dashboard, Reports)
$router->group(['prefix' => '/api/v1/seller', 'middleware' => [AuthMiddleware::class, ApprovedSellerMiddleware::class]], function ($router) {
    // Products
    $router->get('/products', [SellerProductController::class, 'index']);
    $router->post('/products', [SellerProductController::class, 'store'], [CsrfMiddleware::class]);
    $router->get('/products/{id:\d+}', [SellerProductController::class, 'show']);
    $router->patch('/products/{id:\d+}', [SellerProductController::class, 'update'], [CsrfMiddleware::class]);
    $router->delete('/products/{id:\d+}', [SellerProductController::class, 'destroy'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/stock', [SellerProductController::class, 'updateStock'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/status', [SellerProductController::class, 'updateStatus'], [CsrfMiddleware::class]);
    $router->post('/products/{id:\d+}/submit-review', [SellerProductController::class, 'submitReview'], [CsrfMiddleware::class]);

    // Product Images
    $router->post('/products/{id:\d+}/images', [SellerProductImageController::class, 'store'], [CsrfMiddleware::class]);
    $router->delete('/products/{id:\d+}/images/{imageId:\d+}', [SellerProductImageController::class, 'destroy'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/images/{imageId:\d+}/primary', [SellerProductImageController::class, 'setPrimary'], [CsrfMiddleware::class]);

    // Orders
    $router->get('/orders', [SellerOrderController::class, 'index']);
    $router->get('/orders/{id:\d+}', [SellerOrderController::class, 'show']);
    $router->patch('/orders/{id:\d+}/items/{itemId:\d+}/status', [SellerOrderController::class, 'updateItemStatus'], [CsrfMiddleware::class]);
    $router->get('/orders/{id:\d+}/history', [SellerOrderController::class, 'history']);

    // Dashboard
    $router->get('/dashboard/overview', [SellerDashboardController::class, 'overview']);
    $router->get('/dashboard/sales', [SellerDashboardController::class, 'sales']);
    $router->get('/dashboard/recent-orders', [SellerDashboardController::class, 'recentOrders']);

    // Reports
    $router->get('/reports/sales', [SellerReportController::class, 'sales']);
    $router->get('/reports/products', [SellerReportController::class, 'products']);
    $router->get('/reports/orders', [SellerReportController::class, 'orders']);
});
