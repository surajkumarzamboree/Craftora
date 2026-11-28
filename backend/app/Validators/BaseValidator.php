<?php

declare(strict_types=1);

namespace Craftora\Validators;

use Craftora\Exceptions\ValidationException;

abstract class BaseValidator
{
    protected array $errors = [];

    protected function addError(string $field, string $message): void
    {
        if (!isset($this->errors[$field])) {
            $this->errors[$field] = [];
        }
        $this->errors[$field][] = $message;
    }

    public function hasErrors(): bool
    {
        return !empty($this->errors);
    }

    public function getErrors(): array
    {
        return $this->errors;
    }

    public function validateOrThrow(): void
    {
        if ($this->hasErrors()) {
            throw new ValidationException($this->errors);
        }
    }

    protected function validateRequired(array $data, array $fields): void
    {
        foreach ($fields as $field) {
            if (!isset($data[$field]) || trim((string) $data[$field]) === '') {
                $humanName = ucfirst(str_replace('_', ' ', $field));
                $this->addError($field, "{$humanName} is required.");
            }
        }
    }

    protected function validateEmail(string $email, string $field = 'email'): void
    {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->addError($field, "A valid email address is required.");
        }
    }

    protected function validatePhone(string $phone, string $field = 'phone'): void
    {
        $clean = preg_replace('/[^\d+]/', '', $phone);
        if (strlen($clean) < 10 || strlen($clean) > 15) {
            $this->addError($field, "Phone number must be between 10 and 15 digits.");
        }
    }

    protected function validatePassword(string $password, string $field = 'password'): void
    {
        if (strlen($password) < 8) {
            $this->addError($field, "Password must be at least 8 characters long.");
        }
    }

    protected function validatePositiveNumber(mixed $value, string $field, string $label = 'Value'): void
    {
        if (!is_numeric($value) || (float) $value <= 0) {
            $this->addError($field, "{$label} must be a positive number.");
        }
    }

    protected function validateNonNegativeInteger(mixed $value, string $field, string $label = 'Value'): void
    {
        if (!is_numeric($value) || (int) $value < 0 || (int) $value != $value) {
            $this->addError($field, "{$label} must be a non-negative integer.");
        }
    }
}
