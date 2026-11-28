<?php

declare(strict_types=1);

namespace Craftora\Controllers\Customer;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\CartService;

class CartController
{
    private CartService $service;

    public function __construct(CartService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $cart = $this->service->getCart((int) $user['id']);
        return Response::success($cart, 'Shopping cart retrieved');
    }

    public function store(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();
        $cart = $this->service->addItem(
            (int) $user['id'],
            (int) ($body['productId'] ?? 0),
            (int) ($body['quantity'] ?? 1)
        );
        return Response::success($cart, 'Item added to cart', 201);
    }

    public function update(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();
        $cart = $this->service->updateQuantity(
            (int) $user['id'],
            (int) $params['productId'],
            (int) ($body['quantity'] ?? 1)
        );
        return Response::success($cart, 'Cart quantity updated');
    }

    public function destroy(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $cart = $this->service->removeItem((int) $user['id'], (int) $params['productId']);
        return Response::success($cart, 'Item removed from cart');
    }

    public function clear(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $cart = $this->service->clearCart((int) $user['id']);
        return Response::success($cart, 'Shopping cart cleared');
    }
}
