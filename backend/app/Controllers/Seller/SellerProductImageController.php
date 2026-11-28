<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Services\ProductService;

class SellerProductImageController
{
    private ProductService $service;

    public function __construct(ProductService $service)
    {
        $this->service = $service;
    }

    public function store(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $file = $request->file('image');
        if (!$file) {
            throw new AppException('No image file was uploaded.', 'FILE_REQUIRED', 422);
        }

        $altText = $request->input('altText');
        $image = $this->service->addImage((int) $params['id'], (int) $user['id'], $file, $altText);
        return Response::success($image, 'Product image uploaded successfully', 201);
    }

    public function destroy(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $this->service->deleteImage((int) $params['id'], (int) $user['id'], (int) $params['imageId']);
        return Response::success([], 'Product image deleted successfully');
    }

    public function setPrimary(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $images = $this->service->setPrimaryImage((int) $params['id'], (int) $user['id'], (int) $params['imageId']);
        return Response::success($images, 'Primary product image updated');
    }
}
