<?php

declare(strict_types=1);

namespace Craftora\Validators;

class AddressValidator extends BaseValidator
{
    public function validateAddress(array $data): void
    {
        $this->validateRequired($data, [
            'fullName', 'phone', 'addressLine1', 'city', 'state', 'postalCode'
        ]);

        if (!empty($data['phone'])) {
            $this->validatePhone((string) $data['phone'], 'phone');
        }

        if (!empty($data['postalCode'])) {
            $pin = preg_replace('/[^\d]/', '', (string) $data['postalCode']);
            if (strlen($pin) < 4 || strlen($pin) > 10) {
                $this->addError('postalCode', 'Postal code must be valid.');
            }
        }

        $this->validateOrThrow();
    }
}
