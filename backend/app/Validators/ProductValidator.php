<?php

declare(strict_types=1);

namespace Craftora\Validators;

class ProductValidator extends BaseValidator
{
    public function validateProductCreation(array $data): void
    {
        $this->validateRequired($data, ['name', 'categoryId', 'description', 'price', 'stockQuantity']);

        if (!empty($data['price'])) {
            $this->validatePositiveNumber($data['price'], 'price', 'Product price');
        }

        if (isset($data['stockQuantity'])) {
            $this->validateNonNegativeInteger($data['stockQuantity'], 'stockQuantity', 'Stock quantity');
        }

        if (!empty($data['categoryId']) && (!is_numeric($data['categoryId']) || (int) $data['categoryId'] <= 0)) {
            $this->addError('categoryId', 'A valid category must be selected.');
        }

        $this->validateOrThrow();
    }

    public function validateProductUpdate(array $data): void
    {
        if (isset($data['price'])) {
            $this->validatePositiveNumber($data['price'], 'price', 'Product price');
        }

        if (isset($data['stockQuantity'])) {
            $this->validateNonNegativeInteger($data['stockQuantity'], 'stockQuantity', 'Stock quantity');
        }

        if (isset($data['categoryId']) && (!is_numeric($data['categoryId']) || (int) $data['categoryId'] <= 0)) {
            $this->addError('categoryId', 'A valid category must be selected.');
        }

        $this->validateOrThrow();
    }

    public function validateStockUpdate(array $data): void
    {
        $this->validateRequired($data, ['stockQuantity']);
        if (isset($data['stockQuantity'])) {
            $this->validateNonNegativeInteger($data['stockQuantity'], 'stockQuantity', 'Stock quantity');
        }
        $this->validateOrThrow();
    }
}
