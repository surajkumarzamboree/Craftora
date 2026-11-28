<?php

declare(strict_types=1);

namespace Craftora\Validators;

class CategoryValidator extends BaseValidator
{
    public function validateCategory(array $data): void
    {
        $this->validateRequired($data, ['name']);
        if (isset($data['name']) && strlen(trim((string) $data['name'])) < 2) {
            $this->addError('name', 'Category name must be at least 2 characters long.');
        }
        $this->validateOrThrow();
    }
}
