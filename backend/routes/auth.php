<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

use Craftora\Controllers\Auth\AuthController;
use Craftora\Middleware\AuthMiddleware;
use Craftora\Middleware\CsrfMiddleware;
use Craftora\Middleware\RateLimitMiddleware;

$router->group(['prefix' => '/api/v1/auth'], function ($router) {
    // CSRF token retrieval
    $router->get('/csrf', [AuthController::class, 'csrf']);

    // Public Registration & Login (Protected by RateLimit & CSRF)
    $router->post('/register/customer', [AuthController::class, 'registerCustomer'], [CsrfMiddleware::class, RateLimitMiddleware::class]);
    $router->post('/register/seller', [AuthController::class, 'registerSeller'], [CsrfMiddleware::class, RateLimitMiddleware::class]);
    $router->post('/login', [AuthController::class, 'login'], [CsrfMiddleware::class, RateLimitMiddleware::class]);

    // Authenticated Profile & Session
    $router->post('/logout', [AuthController::class, 'logout'], [AuthMiddleware::class, CsrfMiddleware::class]);
    $router->get('/me', [AuthController::class, 'me'], [AuthMiddleware::class]);
    $router->patch('/profile', [AuthController::class, 'updateProfile'], [AuthMiddleware::class, CsrfMiddleware::class]);
    $router->patch('/change-password', [AuthController::class, 'changePassword'], [AuthMiddleware::class, CsrfMiddleware::class]);
});
