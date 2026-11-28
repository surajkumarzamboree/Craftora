<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\OrderDetailRepository;
use Craftora\Repositories\OrderRepository;
use Craftora\Services\OrderService;

class AdminOrderController
{
    private OrderService $orderService;
    private OrderRepository $orderRepo;
    private OrderDetailRepository $orderDetailRepo;

    public function __construct(
        OrderService $orderService,
        OrderRepository $orderRepo,
        OrderDetailRepository $orderDetailRepo
    ) {
        $this->orderService = $orderService;
        $this->orderRepo = $orderRepo;
        $this->orderDetailRepo = $orderDetailRepo;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->orderRepo->listAdminOrders($request->query(), $page, $limit);
        return Response::success($result['data'], 'Orders retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $order = $this->orderRepo->findById((int) $params['id']);
        if (!$order) {
            throw new NotFoundException('Order not found.');
        }

        $order['items'] = $this->orderDetailRepo->findByOrderId((int) $params['id']);
        return Response::success($order, 'Order details retrieved');
    }

    public function updateItemStatus(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $newStatus = $request->input('status');
        $remarks = $request->input('remarks');

        $order = $this->orderService->adminUpdateOrderItemStatus(
            (int) $params['id'],
            (int) $params['itemId'],
            (int) $admin['id'],
            $newStatus,
            $remarks
        );

        return Response::success($order, 'Order item fulfillment status updated');
    }

    public function cancel(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $reason = $request->input('reason', 'Administrative cancellation');

        $order = $this->orderService->adminCancelOrder((int) $params['id'], (int) $admin['id'], $reason);
        return Response::success($order, 'Order cancelled by administrator');
    }

    public function history(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $history = $this->orderService->getOrderHistory((int) $params['id'], (int) $admin['id'], 'ADMIN');
        return Response::success($history, 'Order audit timeline retrieved');
    }
}
