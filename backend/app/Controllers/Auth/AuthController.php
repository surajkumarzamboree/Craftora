<?php

declare(strict_types=1);

namespace Craftora\Controllers\Auth;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Helpers\SessionManager;
use Craftora\Services\AuthService;

class AuthController
{
    private AuthService $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function csrf(Request $request): Response
    {
        $token = SessionManager::getCsrfToken();
        return Response::success([
            'csrfToken' => $token,
            'csrf_token' => $token,
        ], 'CSRF token retrieved successfully');
    }

    public function registerCustomer(Request $request): Response
    {
        $result = $this->authService->registerCustomer($request->getBody());
        return Response::success($result, 'Customer account created successfully', 201);
    }

    public function registerSeller(Request $request): Response
    {
        $result = $this->authService->registerSeller($request->getBody());
        return Response::success($result, 'Seller registered successfully. Profile is pending administrator verification.', 201);
    }

    public function login(Request $request): Response
    {
        $body = $request->getBody();
        $result = $this->authService->login($body['email'] ?? '', $body['password'] ?? '');
        return Response::success($result, 'Authentication successful');
    }

    public function logout(Request $request): Response
    {
        $this->authService->logout();
        return Response::success([], 'Logged out successfully');
    }

    public function me(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $result = $this->authService->me((int) $user['id']);
        return Response::success($result, 'Authenticated user profile retrieved');
    }

    public function updateProfile(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $result = $this->authService->updateProfile((int) $user['id'], $request->getBody());
        return Response::success($result, 'Profile updated successfully');
    }

    public function changePassword(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $body = $request->getBody();
        $this->authService->changePassword(
            (int) $user['id'],
            $body['currentPassword'] ?? $body['current_password'] ?? '',
            $body['newPassword'] ?? $body['new_password'] ?? '',
            $body['confirmPassword'] ?? $body['new_password_confirmation'] ?? $body['confirm_password'] ?? ''
        );
        return Response::success([], 'Password updated successfully');
    }
}
