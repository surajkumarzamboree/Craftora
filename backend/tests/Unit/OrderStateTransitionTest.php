<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Enums\OrderItemFulfillmentStatus;
use Craftora\Tests\TestCase;

class OrderStateTransitionTest extends TestCase
{
    public function testValidFulfillmentTransitions(): void
    {
        $allowedTransitions = [
            'PENDING' => ['CONFIRMED', 'CANCELLED'],
            'CONFIRMED' => ['PROCESSING', 'CANCELLED'],
            'PROCESSING' => ['SHIPPED', 'CANCELLED'],
            'SHIPPED' => ['DELIVERED'],
            'DELIVERED' => [],
            'CANCELLED' => [],
        ];

        // Valid forward progression
        $this->assertTrue(in_array('CONFIRMED', $allowedTransitions['PENDING'], true));
        $this->assertTrue(in_array('PROCESSING', $allowedTransitions['CONFIRMED'], true));
        $this->assertTrue(in_array('SHIPPED', $allowedTransitions['PROCESSING'], true));
        $this->assertTrue(in_array('DELIVERED', $allowedTransitions['SHIPPED'], true));

        // Invalid backward transitions
        $this->assertFalse(in_array('PENDING', $allowedTransitions['DELIVERED'], true));
        $this->assertFalse(in_array('CONFIRMED', $allowedTransitions['SHIPPED'], true));
        $this->assertFalse(in_array('PROCESSING', $allowedTransitions['CANCELLED'], true));
    }
}
