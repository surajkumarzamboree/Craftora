<?php

declare(strict_types=1);

/** @var \Craftora\Core\Router $router */

use Craftora\Controllers\Public\CategoryController;
use Craftora\Controllers\Public\HealthController;
use Craftora\Controllers\Public\MediaController;
use Craftora\Controllers\Public\ProductController;
use Craftora\Controllers\Public\ShopController;

// System Health & Readiness
$router->get('/api/v1/health', [HealthController::class, 'health']);
$router->get('/api/v1/ready', [HealthController::class, 'ready']);
$router->get('/api/v1/csrf-token', [\Craftora\Controllers\Auth\AuthController::class, 'csrf']);

// Controlled Media Serving
$router->get('/api/v1/media/{path:.*}', [MediaController::class, 'serve']);

// Public Categories
$router->get('/api/v1/categories', [CategoryController::class, 'index']);
$router->get('/api/v1/categories/{slug}', [CategoryController::class, 'show']);

// Public Products (Static routes must precede dynamic slug)
$router->get('/api/v1/products', [ProductController::class, 'index']);
$router->get('/api/v1/products/featured', [ProductController::class, 'featured']);
$router->get('/api/v1/products/{id:\d+}', [ProductController::class, 'showById']);
$router->get('/api/v1/products/{slug}', [ProductController::class, 'show']);
$router->get('/api/v1/products/{slug}/related', [ProductController::class, 'related']);

// Public Artisan Shops
$router->get('/api/v1/shops/{slug}', [ShopController::class, 'show']);
$router->get('/api/v1/shops/{slug}/products', [ShopController::class, 'products']);
