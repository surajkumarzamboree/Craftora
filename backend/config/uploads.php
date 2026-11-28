<?php

declare(strict_types=1);

use function Craftora\Helpers\env;

$allowedTypes = env('UPLOAD_ALLOWED_TYPES', 'image/jpeg,image/png,image/webp');
$typesArray = array_values(array_filter(array_map('trim', explode(',', (string) $allowedTypes))));

return [
    'max_size_mb' => (int) env('UPLOAD_MAX_SIZE_MB', 5),
    'max_product_images' => (int) env('UPLOAD_MAX_PRODUCT_IMAGES', 5),
    'allowed_types' => $typesArray,
    'allowed_extensions' => ['jpg', 'jpeg', 'png', 'webp'],
    'base_path' => dirname(__DIR__) . '/storage/uploads',
    'public_url_prefix' => '/api/v1/media',
];
