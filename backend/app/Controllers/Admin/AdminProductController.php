<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\ProductRepository;
use Craftora\Services\ProductService;

class AdminProductController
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
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->productRepo->listAdminProducts($request->query(), $page, $limit);
        return Response::success($result['data'], 'Products retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $product = $this->productRepo->findById((int) $params['id']);
        if (!$product) {
            throw new NotFoundException('Product not found.');
        }
        return Response::success($product, 'Product details retrieved');
    }

    public function approve(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $product = $this->productService->adminApprove((int) $params['id'], (int) $admin['id']);
        return Response::success($product, 'Product approved successfully');
    }

    public function reject(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $reason = $request->input('reason', '');
        $product = $this->productService->adminReject((int) $params['id'], (int) $admin['id'], (string) $reason);
        return Response::success($product, 'Product rejected');
    }

    public function updateStatus(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $status = $request->input('status', 'ACTIVE');
        $product = $this->productService->adminUpdateStatus((int) $params['id'], $status, (int) $admin['id']);
        return Response::success($product, 'Product status updated');
    }

    public function toggleFeatured(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $isFeatured = (bool) ($request->input('isFeatured') ?? $request->input('is_featured') ?? false);
        $product = $this->productService->adminToggleFeatured((int) $params['id'], $isFeatured, (int) $admin['id']);
        return Response::success($product, 'Product featured status updated');
    }

    public function destroy(Request $request, array $params): Response
    {
        $this->productRepo->update((int) $params['id'], ['deleted_at' => date('Y-m-d H:i:s')]);
        return Response::success([], 'Product deleted');
    }
}
