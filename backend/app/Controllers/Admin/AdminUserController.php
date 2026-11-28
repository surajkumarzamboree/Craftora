<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\NotFoundException;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\UserRepository;

class AdminUserController
{
    private UserRepository $repo;
    private AuditLogRepository $auditRepo;

    public function __construct(UserRepository $repo, AuditLogRepository $auditRepo)
    {
        $this->repo = $repo;
        $this->auditRepo = $auditRepo;
    }

    public function index(Request $request): Response
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(max(1, (int) $request->query('limit', 20)), 100);

        $result = $this->repo->listUsers($request->query(), $page, $limit);
        return Response::success($result['data'], 'Users retrieved', 200, $result['meta']);
    }

    public function show(Request $request, array $params): Response
    {
        $user = $this->repo->findById((int) $params['id']);
        if (!$user) {
            throw new NotFoundException('User not found.');
        }
        return Response::success($user, 'User details retrieved');
    }

    public function updateStatus(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $targetId = (int) $params['id'];
        $newStatus = $request->input('status');

        if ($targetId === (int) $admin['id'] && $newStatus !== 'ACTIVE') {
            throw new AppException('Administrators cannot suspend or deactivate their own current account.', 'SELF_SUSPENSION_BLOCKED', 422);
        }

        $targetUser = $this->repo->findById($targetId);
        if (!$targetUser) {
            throw new NotFoundException('User not found.');
        }

        if ($targetUser['role'] === 'ADMIN' && $newStatus !== 'ACTIVE') {
            $activeAdmins = $this->repo->countActiveAdmins();
            if ($activeAdmins <= 1) {
                throw new AppException('Cannot deactivate the last active administrator on the platform.', 'LAST_ADMIN_PROTECTION', 422);
            }
        }

        $this->repo->updateStatus($targetId, $newStatus);
        $this->auditRepo->record((int) $admin['id'], 'USER_STATUS_UPDATED', 'users', $targetId, [
            'previous' => $targetUser['status'],
            'new' => $newStatus,
        ]);

        return Response::success($this->repo->findById($targetId), 'User account status updated');
    }

    public function destroy(Request $request, array $params): Response
    {
        $admin = $request->getAttribute('user');
        $targetId = (int) $params['id'];

        if ($targetId === (int) $admin['id']) {
            throw new AppException('Administrators cannot delete their own current account.', 'SELF_DELETION_BLOCKED', 422);
        }

        $targetUser = $this->repo->findById($targetId);
        if (!$targetUser) {
            throw new NotFoundException('User not found.');
        }

        if ($targetUser['role'] === 'ADMIN') {
            $activeAdmins = $this->repo->countActiveAdmins();
            if ($activeAdmins <= 1) {
                throw new AppException('Cannot delete the last active administrator on the platform.', 'LAST_ADMIN_PROTECTION', 422);
            }
        }

        $this->repo->softDelete($targetId);
        $this->auditRepo->record((int) $admin['id'], 'USER_DELETED', 'users', $targetId);

        return Response::success([], 'User account deleted successfully');
    }
}
