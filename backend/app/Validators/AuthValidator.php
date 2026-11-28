<?php

declare(strict_types=1);

namespace Craftora\Validators;

class AuthValidator extends BaseValidator
{
    public function validateCustomerRegistration(array $data): void
    {
        $this->validateRequired($data, ['name', 'email', 'phone', 'password', 'confirmPassword']);

        if (!empty($data['email'])) {
            $this->validateEmail((string) $data['email']);
        }
        if (!empty($data['phone'])) {
            $this->validatePhone((string) $data['phone']);
        }
        if (!empty($data['password'])) {
            $this->validatePassword((string) $data['password']);
        }
        if (isset($data['password'], $data['confirmPassword']) && $data['password'] !== $data['confirmPassword']) {
            $this->addError('confirmPassword', 'Password confirmation does not match.');
        }

        $this->validateOrThrow();
    }

    public function validateSellerRegistration(array $data): void
    {
        $required = [
            'name', 'email', 'phone', 'password', 'confirmPassword',
            'shopName', 'shopDescription', 'businessAddress', 'city', 'state', 'postalCode'
        ];
        $this->validateRequired($data, $required);

        if (!empty($data['email'])) {
            $this->validateEmail((string) $data['email']);
        }
        if (!empty($data['phone'])) {
            $this->validatePhone((string) $data['phone']);
        }
        if (!empty($data['password'])) {
            $this->validatePassword((string) $data['password']);
        }
        if (isset($data['password'], $data['confirmPassword']) && $data['password'] !== $data['confirmPassword']) {
            $this->addError('confirmPassword', 'Password confirmation does not match.');
        }

        if (!empty($data['postalCode'])) {
            $cleanPin = preg_replace('/[^\d]/', '', (string) $data['postalCode']);
            if (strlen($cleanPin) < 4 || strlen($cleanPin) > 10) {
                $this->addError('postalCode', 'Postal code must be a valid postal / PIN code.');
            }
        }

        $this->validateOrThrow();
    }

    public function validateLogin(array $data): void
    {
        $this->validateRequired($data, ['email', 'password']);
        if (!empty($data['email'])) {
            $this->validateEmail((string) $data['email']);
        }
        $this->validateOrThrow();
    }

    public function validateProfileUpdate(array $data): void
    {
        $this->validateRequired($data, ['name', 'phone']);
        if (!empty($data['phone'])) {
            $this->validatePhone((string) $data['phone']);
        }
        $this->validateOrThrow();
    }

    public function validatePasswordChange(array $data): void
    {
        $this->validateRequired($data, ['currentPassword', 'newPassword', 'confirmPassword']);
        if (!empty($data['newPassword'])) {
            $this->validatePassword((string) $data['newPassword'], 'newPassword');
        }
        if (isset($data['newPassword'], $data['confirmPassword']) && $data['newPassword'] !== $data['confirmPassword']) {
            $this->addError('confirmPassword', 'New password confirmation does not match.');
        }
        $this->validateOrThrow();
    }
}
