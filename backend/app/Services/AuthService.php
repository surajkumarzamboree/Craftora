<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Database;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\AuthenticationException;
use Craftora\Exceptions\AuthorizationException;
use Craftora\Exceptions\ConflictException;
use Craftora\Helpers\SessionManager;
use Craftora\Repositories\AuditLogRepository;
use Craftora\Repositories\SellerProfileRepository;
use Craftora\Repositories\UserRepository;
use Craftora\Validators\AuthValidator;

class AuthService
{
    private UserRepository $userRepo;
    private SellerProfileRepository $sellerRepo;
    private AuditLogRepository $auditRepo;
    private AuthValidator $validator;

    public function __construct(
        UserRepository $userRepo,
        SellerProfileRepository $sellerRepo,
        AuditLogRepository $auditRepo,
        AuthValidator $validator
    ) {
        $this->userRepo = $userRepo;
        $this->sellerRepo = $sellerRepo;
        $this->auditRepo = $auditRepo;
        $this->validator = $validator;
    }

    public function registerCustomer(array $data): array
    {
        $this->validator->validateCustomerRegistration($data);

        $email = strtolower(trim($data['email']));
        if ($this->userRepo->findByEmail($email)) {
            throw new ConflictException('An account with this email address already exists.');
        }

        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

        $userId = $this->userRepo->create([
            'name' => trim($data['name']),
            'email' => $email,
            'password_hash' => $passwordHash,
            'phone' => trim($data['phone']),
            'role' => 'CUSTOMER',
            'status' => 'ACTIVE',
        ]);

        $user = $this->userRepo->findById($userId);
        SessionManager::loginUser($user);

        $this->auditRepo->record($userId, 'USER_REGISTERED', 'users', $userId, ['role' => 'CUSTOMER']);

        return [
            'user' => $user,
            'role' => 'CUSTOMER',
        ];
    }

    public function registerSeller(array $data): array
    {
        $this->validator->validateSellerRegistration($data);

        $email = strtolower(trim($data['email']));
        if ($this->userRepo->findByEmail($email)) {
            throw new ConflictException('An account with this email address already exists.');
        }

        // Generate base shop slug
        $shopSlug = $this->generateSlug($data['shopName']);
        if ($this->sellerRepo->findByShopSlug($shopSlug)) {
            $shopSlug .= '-' . substr(bin2hex(random_bytes(3)), 0, 6);
        }

        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

        // Transactional creation of user and seller profile
        $result = Database::transaction(function () use ($data, $email, $passwordHash, $shopSlug) {
            $userId = $this->userRepo->create([
                'name' => trim($data['name']),
                'email' => $email,
                'password_hash' => $passwordHash,
                'phone' => trim($data['phone']),
                'role' => 'SELLER',
                'status' => 'ACTIVE',
            ]);

            $this->sellerRepo->create([
                'user_id' => $userId,
                'shop_name' => trim($data['shopName']),
                'shop_slug' => $shopSlug,
                'description' => $data['shopDescription'] ?? null,
                'business_address' => trim($data['businessAddress']),
                'city' => trim($data['city']),
                'state' => trim($data['state']),
                'postal_code' => trim($data['postalCode']),
                'verification_status' => 'PENDING',
            ]);

            return $userId;
        });

        $user = $this->userRepo->findById($result);
        $profile = $this->sellerRepo->findByUserId($result);

        SessionManager::loginUser($user);

        $this->auditRepo->record($result, 'SELLER_REGISTERED', 'seller_profiles', (int) $profile['id'], [
            'shop_name' => $data['shopName'],
            'shop_slug' => $shopSlug,
        ]);

        return [
            'user' => $user,
            'role' => 'SELLER',
            'sellerProfile' => $profile,
        ];
    }

    public function login(string $email, string $password): array
    {
        $this->validator->validateLogin(['email' => $email, 'password' => $password]);

        $user = $this->userRepo->findByEmail($email, true);
        if (!$user || !password_verify($password, $user['password_hash'])) {
            throw new AuthenticationException('Invalid email or password.');
        }

        if ($user['status'] === 'SUSPENDED') {
            throw new AuthorizationException('Your account has been suspended. Please contact platform support.');
        }

        if ($user['status'] !== 'ACTIVE') {
            throw new AuthorizationException('Your account is currently inactive.');
        }

        // Rehash password if algorithm settings have updated
        if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
            $newHash = password_hash($password, PASSWORD_DEFAULT);
            $this->userRepo->updatePassword((int) $user['id'], $newHash);
        }

        $this->userRepo->updateLastLogin((int) $user['id']);

        $safeUser = $this->userRepo->findById((int) $user['id']);
        SessionManager::loginUser($safeUser);

        $sellerProfile = null;
        if ($safeUser['role'] === 'SELLER') {
            $sellerProfile = $this->sellerRepo->findByUserId((int) $safeUser['id']);
        }

        $this->auditRepo->record((int) $user['id'], 'USER_LOGIN', 'users', (int) $user['id']);

        return [
            'user' => $safeUser,
            'role' => $safeUser['role'],
            'sellerProfile' => $sellerProfile,
        ];
    }

    public function logout(): void
    {
        $userId = SessionManager::getUserId();
        if ($userId) {
            $this->auditRepo->record($userId, 'USER_LOGOUT', 'users', $userId);
        }
        SessionManager::logout();
    }

    public function me(int $userId): array
    {
        $user = $this->userRepo->findById($userId);
        if (!$user) {
            throw new AuthenticationException('User account not found.');
        }

        $sellerProfile = null;
        if ($user['role'] === 'SELLER') {
            $sellerProfile = $this->sellerRepo->findByUserId($userId);
        }

        return [
            'user' => $user,
            'role' => $user['role'],
            'sellerProfile' => $sellerProfile,
        ];
    }

    public function updateProfile(int $userId, array $data): array
    {
        $this->validator->validateProfileUpdate($data);

        $this->userRepo->updateProfile($userId, [
            'name' => $data['name'],
            'phone' => $data['phone'],
        ]);

        return $this->me($userId);
    }

    public function changePassword(int $userId, string $currentPassword, string $newPassword, string $confirmPassword): bool
    {
        $this->validator->validatePasswordChange([
            'currentPassword' => $currentPassword,
            'newPassword' => $newPassword,
            'confirmPassword' => $confirmPassword,
        ]);

        $user = $this->userRepo->findById($userId);
        $userWithHash = $this->userRepo->findByEmail($user['email'], true);

        if (!password_verify($currentPassword, $userWithHash['password_hash'])) {
            throw new AppException('The current password provided is incorrect.', 'INVALID_CURRENT_PASSWORD', 400);
        }

        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $this->userRepo->updatePassword($userId, $newHash);

        $this->auditRepo->record($userId, 'PASSWORD_CHANGED', 'users', $userId);

        return true;
    }

    private function generateSlug(string $name): string
    {
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        return $slug ?: 'shop-' . bin2hex(random_bytes(4));
    }
}
