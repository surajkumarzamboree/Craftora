<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

use Craftora\Controllers\Admin\AdminAuditLogController;
use Craftora\Controllers\Admin\AdminCategoryController;
use Craftora\Controllers\Admin\AdminDashboardController;
use Craftora\Controllers\Admin\AdminOrderController;
use Craftora\Controllers\Admin\AdminPaymentController;
use Craftora\Controllers\Admin\AdminProductController;
use Craftora\Controllers\Admin\AdminReportController;
use Craftora\Controllers\Admin\AdminSellerController;
use Craftora\Controllers\Admin\AdminUserController;
use Craftora\Middleware\AdminMiddleware;
use Craftora\Middleware\AuthMiddleware;
use Craftora\Middleware\CsrfMiddleware;

$router->group(['prefix' => '/api/v1/admin', 'middleware' => [AuthMiddleware::class, AdminMiddleware::class]], function ($router) {
    // Dashboard
    $router->get('/dashboard/overview', [AdminDashboardController::class, 'overview']);
    $router->get('/dashboard/sales', [AdminDashboardController::class, 'sales']);
    $router->get('/dashboard/recent-orders', [AdminDashboardController::class, 'recentOrders']);
    $router->get('/dashboard/top-products', [AdminDashboardController::class, 'topProducts']);
    $router->get('/dashboard/category-distribution', [AdminDashboardController::class, 'categoryDistribution']);

    // Users
    $router->get('/users', [AdminUserController::class, 'index']);
    $router->get('/users/{id:\d+}', [AdminUserController::class, 'show']);
    $router->patch('/users/{id:\d+}/status', [AdminUserController::class, 'updateStatus'], [CsrfMiddleware::class]);
    $router->delete('/users/{id:\d+}', [AdminUserController::class, 'destroy'], [CsrfMiddleware::class]);

    // Sellers
    $router->get('/sellers', [AdminSellerController::class, 'index']);
    $router->get('/sellers/{id:\d+}', [AdminSellerController::class, 'show']);
    $router->patch('/sellers/{id:\d+}/approve', [AdminSellerController::class, 'approve'], [CsrfMiddleware::class]);
    $router->patch('/sellers/{id:\d+}/reject', [AdminSellerController::class, 'reject'], [CsrfMiddleware::class]);
    $router->patch('/sellers/{id:\d+}/status', [AdminSellerController::class, 'updateStatus'], [CsrfMiddleware::class]);
    $router->get('/sellers/{id:\d+}/products', [AdminSellerController::class, 'products']);
    $router->get('/sellers/{id:\d+}/orders', [AdminSellerController::class, 'orders']);

    // Categories
    $router->get('/categories', [AdminCategoryController::class, 'index']);
    $router->post('/categories', [AdminCategoryController::class, 'store'], [CsrfMiddleware::class]);
    $router->get('/categories/{id:\d+}', [AdminCategoryController::class, 'show']);
    $router->patch('/categories/{id:\d+}', [AdminCategoryController::class, 'update'], [CsrfMiddleware::class]);
    $router->delete('/categories/{id:\d+}', [AdminCategoryController::class, 'destroy'], [CsrfMiddleware::class]);
    $router->patch('/categories/{id:\d+}/status', [AdminCategoryController::class, 'update'], [CsrfMiddleware::class]);
    $router->post('/categories/{id:\d+}/image', [AdminCategoryController::class, 'uploadImage'], [CsrfMiddleware::class]);

    // Products
    $router->get('/products', [AdminProductController::class, 'index']);
    $router->get('/products/{id:\d+}', [AdminProductController::class, 'show']);
    $router->patch('/products/{id:\d+}/approve', [AdminProductController::class, 'approve'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/reject', [AdminProductController::class, 'reject'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/status', [AdminProductController::class, 'updateStatus'], [CsrfMiddleware::class]);
    $router->patch('/products/{id:\d+}/featured', [AdminProductController::class, 'toggleFeatured'], [CsrfMiddleware::class]);
    $router->delete('/products/{id:\d+}', [AdminProductController::class, 'destroy'], [CsrfMiddleware::class]);

    // Orders
    $router->get('/orders', [AdminOrderController::class, 'index']);
    $router->get('/orders/{id:\d+}', [AdminOrderController::class, 'show']);
    $router->patch('/orders/{id:\d+}/items/{itemId:\d+}/status', [AdminOrderController::class, 'updateItemStatus'], [CsrfMiddleware::class]);
    $router->post('/orders/{id:\d+}/cancel', [AdminOrderController::class, 'cancel'], [CsrfMiddleware::class]);
    $router->get('/orders/{id:\d+}/history', [AdminOrderController::class, 'history']);

    // Payments
    $router->get('/payments', [AdminPaymentController::class, 'index']);
    $router->get('/payments/{id:\d+}', [AdminPaymentController::class, 'show']);
    $router->patch('/payments/{id:\d+}/status', [AdminPaymentController::class, 'updateStatus'], [CsrfMiddleware::class]);
    $router->patch('/payments/{id:\d+}/confirm-cod', [AdminPaymentController::class, 'confirmCod'], [CsrfMiddleware::class]);

    // Reports
    $router->get('/reports/users', [AdminReportController::class, 'users']);
    $router->get('/reports/sellers', [AdminReportController::class, 'sellers']);
    $router->get('/reports/products', [AdminReportController::class, 'products']);
    $router->get('/reports/orders', [AdminReportController::class, 'orders']);
    $router->get('/reports/sales', [AdminReportController::class, 'sales']);
    $router->get('/reports/cart', [AdminReportController::class, 'cart']);
    $router->get('/reports/payments', [AdminReportController::class, 'payments']);
    $router->get('/reports/order-status', [AdminReportController::class, 'orderStatus']);

    // Audit Logs
    $router->get('/audit-logs', [AdminAuditLogController::class, 'index']);
});
