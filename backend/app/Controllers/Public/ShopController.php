<?php

declare(strict_types=1);

namespace Craftora\Controllers\Public;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\MarketplaceService;

class ShopController
{
    private MarketplaceService $service;

    public function __construct(MarketplaceService $service)
    {
        $this->service = $service;
    }

    public function show(Request $request, array $params): Response
    {
        $shop = $this->service->getShopBySlug($params['slug']);
        return Response::success($shop, 'Artisan shop details retrieved');
    }

    public function products(Request $request, array $params): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->service->getShopProducts($params['slug'], $request->query(), $page, $limit);
        return Response::success($result['data'], 'Artisan products retrieved', 200, $result['meta']);
    }
}
