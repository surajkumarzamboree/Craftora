<?php

declare(strict_types=1);

namespace Craftora\Controllers\Customer;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\AddressService;

class AddressController
{
    private AddressService $service;

    public function __construct(AddressService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $addresses = $this->service->getCustomerAddresses((int) $user['id']);
        return Response::success($addresses, 'Customer addresses retrieved');
    }

    public function store(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $address = $this->service->createAddress((int) $user['id'], $request->getBody());
        return Response::success($address, 'Delivery address saved', 201);
    }

    public function update(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $address = $this->service->updateAddress((int) $params['id'], (int) $user['id'], $request->getBody());
        return Response::success($address, 'Delivery address updated');
    }

    public function destroy(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $this->service->deleteAddress((int) $params['id'], (int) $user['id']);
        return Response::success([], 'Delivery address deleted');
    }

    public function setDefault(Request $request, array $params): Response
    {
        $user = $request->getAttribute('user');
        $addresses = $this->service->setDefaultAddress((int) $params['id'], (int) $user['id']);
        return Response::success($addresses, 'Default address updated');
    }
}
