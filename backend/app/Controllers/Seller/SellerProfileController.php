<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Repositories\SellerProfileRepository;
use Craftora\Services\UploadService;

class SellerProfileController
{
    private SellerProfileRepository $repo;
    private UploadService $uploadService;

    public function __construct(SellerProfileRepository $repo, UploadService $uploadService)
    {
        $this->repo = $repo;
        $this->uploadService = $uploadService;
    }

    public function show(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $profile = $this->repo->findByUserId((int) $user['id']);
        return Response::success($profile, 'Seller profile retrieved');
    }

    public function update(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();

        $updateData = [];
        $fields = ['shopName' => 'shop_name', 'description' => 'description', 'businessAddress' => 'business_address', 'city' => 'city', 'state' => 'state', 'postalCode' => 'postal_code'];
        foreach ($fields as $inputKey => $dbCol) {
            if (isset($body[$inputKey])) {
                $updateData[$dbCol] = trim((string) $body[$inputKey]);
            }
        }

        $this->repo->update((int) $user['id'], $updateData);
        $profile = $this->repo->findByUserId((int) $user['id']);

        return Response::success($profile, 'Seller profile updated successfully');
    }

    public function uploadLogo(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $file = $request->file('logo');
        if (!$file) {
            throw new AppException('No logo file was uploaded.', 'FILE_REQUIRED', 422);
        }

        $uploaded = $this->uploadService->storeImage($file, 'sellers');
        $this->repo->update((int) $user['id'], ['logo_path' => $uploaded['storage_path']]);

        $profile = $this->repo->findByUserId((int) $user['id']);
        return Response::success($profile, 'Shop logo uploaded successfully');
    }
}
