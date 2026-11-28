<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\DashboardService;

class SellerDashboardController
{
    private DashboardService $service;

    public function __construct(DashboardService $service)
    {
        $this->service = $service;
    }

    public function overview(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $overview = $this->service->getSellerOverview((int) $user['id']);
        return Response::success($overview, 'Seller dashboard metrics retrieved');
    }

    public function sales(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $days = (int) $request->query('days', 30);
        $chart = $this->service->getSellerSalesChart((int) $user['id'], $days);
        return Response::success($chart, 'Seller sales trend retrieved');
    }

    public function recentOrders(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $limit = (int) $request->query('limit', 5);
        $orders = $this->service->getSellerRecentOrders((int) $user['id'], $limit);
        return Response::success($orders, 'Recent seller orders retrieved');
    }
}
