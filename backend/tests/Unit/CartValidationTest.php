<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Exceptions\ValidationException;
use Craftora\Tests\TestCase;
use Craftora\Validators\CartValidator;

class CartValidationTest extends TestCase
{
    public function testRejectZeroOrNegativeQuantity(): void
    {
        $validator = new CartValidator();

        $threwZero = false;
        try {
            $validator->validateAddToCart(['productId' => 1, 'quantity' => 0]);
        } catch (ValidationException $e) {
            $threwZero = true;
            $this->assert(isset($e->getErrors()['quantity']));
        }
        $this->assertTrue($threwZero);

        $threwNegative = false;
        try {
            $validator->validateAddToCart(['productId' => 1, 'quantity' => -3]);
        } catch (ValidationException $e) {
            $threwNegative = true;
        }
        $this->assertTrue($threwNegative);
    }

    public function testAcceptPositiveQuantity(): void
    {
        $validator = new CartValidator();
        $validator->validateAddToCart(['productId' => 5, 'quantity' => 3]);
        $this->assertFalse($validator->hasErrors());
    }
}
