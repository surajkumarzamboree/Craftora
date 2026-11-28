<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\DashboardService;

class AdminDashboardController
{
    private DashboardService $service;

    public function __construct(DashboardService $service)
    {
        $this->service = $service;
    }

    public function overview(Request $request): Response
    {
        $overview = $this->service->getAdminOverview();
        return Response::success($overview, 'Administrator dashboard overview metrics retrieved');
    }

    public function sales(Request $request): Response
    {
        $days = (int) $request->query('days', 30);
        $chart = $this->service->getAdminSalesChart($days);
        return Response::success($chart, 'Platform sales time-series retrieved');
    }

    public function recentOrders(Request $request): Response
    {
        $limit = (int) $request->query('limit', 5);
        $orders = $this->service->getAdminRecentOrders($limit);
        return Response::success($orders, 'Recent orders retrieved');
    }

    public function topProducts(Request $request): Response
    {
        $limit = (int) $request->query('limit', 5);
        $top = $this->service->getAdminTopProducts($limit);
        return Response::success($top, 'Top selling handmade products retrieved');
    }

    public function categoryDistribution(Request $request): Response
    {
        $distribution = $this->service->getAdminCategoryDistribution();
        return Response::success($distribution, 'Category product distribution retrieved');
    }
}
