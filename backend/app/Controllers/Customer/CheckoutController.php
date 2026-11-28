<?php

declare(strict_types=1);

namespace Craftora\Controllers\Customer;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\CheckoutService;

class CheckoutController
{
    private CheckoutService $service;

    public function __construct(CheckoutService $service)
    {
        $this->service = $service;
    }

    public function preview(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $addressId = $request->input('addressId') ? (int) $request->input('addressId') : null;
        $preview = $this->service->previewCheckout((int) $user['id'], $addressId);
        return Response::success($preview, 'Checkout preview calculated');
    }

    public function placeOrder(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();
        if ($request->header('x-idempotency-key')) {
            $body['idempotencyKey'] = $request->header('x-idempotency-key');
        }
        $order = $this->service->placeOrder((int) $user['id'], $body);
        $status = !empty($order['idempotentReplay']) ? 200 : 201;
        return Response::success($order, 'Order placed successfully', $status);
    }
}
