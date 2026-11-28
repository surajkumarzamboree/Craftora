<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\PaymentService;

class AdminPaymentController
{
    private PaymentService $service;

    public function __construct(PaymentService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->service->listPayments($request->query(), $page, $limit);
        return Response::success($result['data'], 'Payments retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $payment = $this->service->getPaymentById((int) $params['id']);
        return Response::success($payment, 'Payment transaction details retrieved');
    }

    public function updateStatus(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $status = $request->input('status');
        $payment = $this->service->updatePaymentStatus((int) $params['id'], $status, (int) $admin['id']);
        return Response::success($payment, 'Payment status updated');
    }

    public function confirmCod(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $payment = $this->service->confirmCodCollection((int) $params['id'], (int) $admin['id']);
        return Response::success($payment, 'Cash on Delivery collection confirmed');
    }
}
