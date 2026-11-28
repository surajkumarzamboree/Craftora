<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\OrderDetailRepository;
use Craftora\Repositories\ProductRepository;
use Craftora\Repositories\SellerProfileRepository;
use Craftora\Repositories\UserRepository;

class AdminSellerController
{
    private SellerProfileRepository $sellerRepo;
    private UserRepository $userRepo;
    private ProductRepository $productRepo;
    private OrderDetailRepository $orderDetailRepo;
    private AuditLogRepository $auditRepo;

    public function __construct(
        SellerProfileRepository $sellerRepo,
        UserRepository $userRepo,
        ProductRepository $productRepo,
        OrderDetailRepository $orderDetailRepo,
        AuditLogRepository $auditRepo
    ) {
        $this->sellerRepo = $sellerRepo;
        $this->userRepo = $userRepo;
        $this->productRepo = $productRepo;
        $this->orderDetailRepo = $orderDetailRepo;
        $this->auditRepo = $auditRepo;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->sellerRepo->listSellers($request->query(), $page, $limit);
        return Response::success($result['data'], 'Sellers retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $seller = $this->sellerRepo->findById((int) $params['id']);
        if (!$seller) {
            throw new NotFoundException('Seller profile not found.');
        }
        return Response::success($seller, 'Seller profile retrieved');
    }

    public function approve(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $id = (int) $params['id'];

        $seller = $this->sellerRepo->findById($id);
        if (!$seller) {
            throw new NotFoundException('Seller profile not found.');
        }

        $userId = (int) $seller['user_id'];
        $this->sellerRepo->updateVerificationStatus($userId, 'APPROVED', null, (int) $admin['id']);
        $this->auditRepo->record((int) $admin['id'], 'SELLER_APPROVED', 'seller_profiles', (int) $seller['id']);

        return Response::success($this->sellerRepo->findById($id), 'Seller approved successfully');
    }

    public function reject(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $id = (int) $params['id'];

        $seller = $this->sellerRepo->findById($id);
        if (!$seller) {
            throw new NotFoundException('Seller profile not found.');
        }

        $userId = (int) $seller['user_id'];
        $reason = trim((string) $request->input('reason', 'Verification documents did not meet requirements.'));
        if ($reason === '') {
            $reason = 'Verification documents did not meet requirements.';
        }

        $this->sellerRepo->updateVerificationStatus($userId, 'REJECTED', $reason, (int) $admin['id']);
        $this->auditRepo->record((int) $admin['id'], 'SELLER_REJECTED', 'seller_profiles', (int) $seller['id'], [
            'reason' => $reason,
        ]);

        return Response::success($this->sellerRepo->findById($id), 'Seller rejected');
    }

    public function updateStatus(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $targetUserId = (int) $params['id'];
        $status = $request->input('status');

        $this->userRepo->updateStatus($targetUserId, $status);
        $this->auditRepo->record((int) $admin['id'], 'SELLER_ACCOUNT_STATUS_UPDATED', 'users', $targetUserId, ['status' => $status]);

        return Response::success($this->sellerRepo->findByUserId($targetUserId), 'Seller account status updated');
    }

    public function products(Request $request, array $params): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 50);

        $result = $this->productRepo->listSellerProducts((int) $params['id'], $request->query(), $page, $limit);
        return Response::success($result['data'], 'Seller products retrieved', 200, $result['meta']);
    }

    public function orders(Request $request, array $params): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 50);

        $result = $this->orderDetailRepo->listSellerOrders((int) $params['id'], $request->query(), $page, $limit);
        return Response::success($result['data'], 'Seller order fulfillment items retrieved', 200, $result['meta']);
    }
}
