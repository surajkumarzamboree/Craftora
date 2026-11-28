<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Exceptions\AuthorizationException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AddressRepository;
use Craftora\Validators\AddressValidator;

class AddressService
{
    private AddressRepository $repo;
    private AddressValidator $validator;

    public function __construct(AddressRepository $repo, AddressValidator $validator)
    {
        $this->repo = $repo;
        $this->validator = $validator;
    }

    public function getCustomerAddresses(int $userId): array
    {
        return $this->repo->findByUserId($userId);
    }

    public function getAddressById(int $id, int $userId): array
    {
        $addr = $this->repo->findById($id, $userId);
        if (!$addr) {
            throw new NotFoundException("Address not found.");
        }
        return $addr;
    }

    public function createAddress(int $userId, array $data): array
    {
        $this->validator->validateAddress($data);

        $data['user_id'] = $userId;
        $id = $this->repo->create($data);

        return $this->getAddressById($id, $userId);
    }

    public function updateAddress(int $id, int $userId, array $data): array
    {
        $this->getAddressById($id, $userId);
        $this->validator->validateAddress($data);

        $this->repo->update($id, $userId, $data);
        return $this->getAddressById($id, $userId);
    }

    public function setDefaultAddress(int $id, int $userId): array
    {
        $this->getAddressById($id, $userId);
        $this->repo->setDefault($id, $userId);
        return $this->getCustomerAddresses($userId);
    }

    public function deleteAddress(int $id, int $userId): bool
    {
        $this->getAddressById($id, $userId);
        return $this->repo->delete($id, $userId);
    }
}
