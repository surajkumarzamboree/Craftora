<?php

declare(strict_types=1);

namespace Craftora\Controllers\Customer;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\OrderService;

class CustomerOrderController
{
    private OrderService $service;

    public function __construct(OrderService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 50);

        $result = $this->service->getCustomerOrders((int) $user['id'], $page, $limit);
        return Response::success($result['data'], 'Customer orders retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $order = $this->service->getCustomerOrder((int) $params['id'], (int) $user['id']);
        return Response::success($order, 'Order details retrieved');
    }

    public function history(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $history = $this->service->getOrderHistory((int) $params['id'], (int) $user['id'], 'CUSTOMER');
        return Response::success($history, 'Order history timeline retrieved');
    }

    public function cancel(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $reason = $request->input('reason');
        $itemIds = $request->input('item_ids');
        $order = $this->service->cancelCustomerOrder((int) $params['id'], (int) $user['id'], $reason, $itemIds);
        return Response::success($order, 'Order cancelled successfully');
    }
}
