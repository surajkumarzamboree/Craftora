<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Exceptions\ValidationException;
use Craftora\Tests\TestCase;
use Craftora\Validators\AuthValidator;

class InputValidationTest extends TestCase
{
    public function testEmailNormalizationAndValidation(): void
    {
        $validator = new AuthValidator();

        $threwInvalidEmail = false;
        try {
            $validator->validateLogin(['email' => 'invalid-email-string', 'password' => 'secret123']);
        } catch (ValidationException $e) {
            $threwInvalidEmail = true;
            $this->assert(isset($e->getErrors()['email']));
        }
        $this->assertTrue($threwInvalidEmail);
    }

    public function testPasswordConfirmationMismatch(): void
    {
        $validator = new AuthValidator();

        $threwMismatch = false;
        try {
            $validator->validateCustomerRegistration([
                'name' => 'Test User',
                'email' => 'test@example.com',
                'phone' => '+919876543210',
                'password' => 'Secret123!',
                'confirmPassword' => 'DifferentSecret123!',
            ]);
        } catch (ValidationException $e) {
            $threwMismatch = true;
            $this->assert(isset($e->getErrors()['confirmPassword']));
        }
        $this->assertTrue($threwMismatch);
    }
}
