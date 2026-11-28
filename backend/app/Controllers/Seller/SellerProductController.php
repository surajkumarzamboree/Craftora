<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Repositories\ProductRepository;
use Craftora\Services\ProductService;

class SellerProductController
{
    private ProductService $productService;
    private ProductRepository $productRepo;

    public function __construct(ProductService $productService, ProductRepository $productRepo)
    {
        $this->productService = $productService;
        $this->productRepo = $productRepo;
    }

    public function index(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 50);

        $result = $this->productRepo->listSellerProducts((int) $user['id'], $request->query(), $page, $limit);
        return Response::success($result['data'], 'Seller products retrieved', 200, $result['meta']);
    }

    public function store(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $product = $this->productService->createDraft((int) $user['id'], $request->getBody());
        return Response::success($product, 'Draft product created successfully', 201);
    }

    public function show(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $product = $this->productRepo->findById((int) $params['id']);

        if (!$product || (int) $product['seller_id'] !== (int) $user['id']) {
            return Response::error('Product not found.', 'NOT_FOUND', 404);
        }

        return Response::success($product, 'Product details retrieved');
    }

    public function update(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $product = $this->productService->updateProduct((int) $params['id'], (int) $user['id'], $request->getBody());
        return Response::success($product, 'Product updated successfully');
    }

    public function destroy(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $this->productService->deleteProduct((int) $params['id'], (int) $user['id']);
        return Response::success([], 'Product deleted successfully');
    }

    public function updateStock(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();
        $product = $this->productService->updateStock((int) $params['id'], (int) $user['id'], (int) ($body['stockQuantity'] ?? 0));
        return Response::success($product, 'Inventory stock updated');
    }

    public function updateStatus(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $status = $request->input('status', 'ACTIVE');
        $product = $this->productService->updateStatus((int) $params['id'], (int) $user['id'], $status);
        return Response::success($product, 'Product status updated');
    }

    public function submitReview(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $product = $this->productService->submitForReview((int) $params['id'], (int) $user['id']);
        return Response::success($product, 'Product submitted for administrator review');
    }
}
