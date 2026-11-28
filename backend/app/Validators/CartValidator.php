<?php

declare(strict_types=1);

namespace Craftora\Validators;

class CartValidator extends BaseValidator
{
    public function validateAddToCart(array $data): void
    {
        $this->validateRequired($data, ['productId', 'quantity']);
        if (isset($data['productId']) && (!is_numeric($data['productId']) || (int) $data['productId'] <= 0)) {
            $this->addError('productId', 'A valid product must be selected.');
        }
        if (isset($data['quantity'])) {
            $this->validatePositiveNumber($data['quantity'], 'quantity', 'Cart quantity');
        }
        $this->validateOrThrow();
    }

    public function validateUpdateQuantity(array $data): void
    {
        $this->validateRequired($data, ['quantity']);
        if (isset($data['quantity'])) {
            $this->validatePositiveNumber($data['quantity'], 'quantity', 'Cart quantity');
        }
        $this->validateOrThrow();
    }
}
