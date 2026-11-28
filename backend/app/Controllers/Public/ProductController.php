<?php

declare(strict_types=1);

namespace Craftora\Controllers\Public;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\MarketplaceService;

class ProductController
{
    private MarketplaceService $service;

    public function __construct(MarketplaceService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search'),
            'category' => $request->query('category'),
            'seller' => $request->query('seller'),
            'minPrice' => $request->query('minPrice'),
            'maxPrice' => $request->query('maxPrice'),
            'inStock' => $request->query('inStock'),
            'featured' => $request->query('featured'),
            'sortBy' => $request->query('sortBy', 'newest'),
        ];

        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->service->getProducts($filters, $page, $limit);
        return Response::success($result['data'], 'Products retrieved successfully', 200, $result['meta']);
    }

    public function featured(Request $request): Response
    {
        $limit = min(max(1, (int) $request->query('limit', 8)), 24);
        $products = $this->service->getFeaturedProducts($limit);
        return Response::success($products, 'Featured handmade products retrieved');
    }

    public function show(Request $request, array $params): Response
    {
        $product = $this->service->getProductBySlug($params['slug']);
        return Response::success($product, 'Product details retrieved');
    }

    public function showById(Request $request, array $params): Response
    {
        $product = $this->service->getProductById((int) $params['id']);
        return Response::success($product, 'Product details retrieved');
    }

    public function related(Request $request, array $params): Response
    {
        $limit = min(max(1, (int) $request->query('limit', 4)), 12);
        $related = $this->service->getRelatedProducts($params['slug'], $limit);
        return Response::success($related, 'Related products retrieved');
    }
}
