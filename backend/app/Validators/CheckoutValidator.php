<?php

declare(strict_types=1);

namespace Craftora\Validators;

class CheckoutValidator extends BaseValidator
{
    public function validateCheckout(array $data): void
    {
        $this->validateRequired($data, ['addressId', 'paymentMethod']);

        if (!empty($data['paymentMethod']) && !in_array($data['paymentMethod'], ['CASH_ON_DELIVERY', 'DEMO_ONLINE'], true)) {
            $this->addError('paymentMethod', 'Supported payment methods are CASH_ON_DELIVERY and DEMO_ONLINE.');
        }

        if (isset($data['addressId']) && (!is_numeric($data['addressId']) || (int) $data['addressId'] <= 0)) {
            $this->addError('addressId', 'A valid delivery address must be selected.');
        }

        $this->validateOrThrow();
    }
}
