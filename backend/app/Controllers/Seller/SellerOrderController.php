<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Repositories\OrderDetailRepository;
use Craftora\Services\OrderService;

class SellerOrderController
{
    private OrderService $orderService;
    private OrderDetailRepository $orderDetailRepo;

    public function __construct(OrderService $orderService, OrderDetailRepository $orderDetailRepo)
    {
        $this->orderService = $orderService;
        $this->orderDetailRepo = $orderDetailRepo;
    }

    public function index(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 50);

        $result = $this->orderDetailRepo->listSellerOrders((int) $user['id'], $request->query(), $page, $limit);
        return Response::success($result['data'], 'Seller orders retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $order = $this->orderService->getSellerOrder((int) $params['id'], (int) $user['id']);
        return Response::success($order, 'Seller order details retrieved');
    }

    public function updateItemStatus(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $newStatus = $request->input('status');
        $order = $this->orderService->updateSellerOrderItemStatus(
            (int) $params['id'],
            (int) $params['itemId'],
            (int) $user['id'],
            $newStatus
        );
        return Response::success($order, 'Order item fulfillment status updated');
    }

    public function history(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $history = $this->orderService->getOrderHistory((int) $params['id'], (int) $user['id'], 'SELLER');
        return Response::success($history, 'Order history timeline retrieved');
    }
}
