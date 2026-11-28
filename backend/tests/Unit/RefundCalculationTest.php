<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Tests\TestCase;

class RefundCalculationTest extends TestCase
{
    public function testPartialCancellationRefundCalculation(): void
    {
        $orderTotal = 2500.00;
        $items = [
            ['id' => 1, 'subtotal' => 1000.00, 'status' => 'CANCELLED'],
            ['id' => 2, 'subtotal' => 1500.00, 'status' => 'DELIVERED'],
        ];

        $refundableAmount = 0.0;
        foreach ($items as $item) {
            if ($item['status'] === 'CANCELLED') {
                $refundableAmount += $item['subtotal'];
            }
        }

        $this->assertEquals(1000.00, $refundableAmount);
        $this->assertEquals('1000.00', number_format($refundableAmount, 2, '.', ''));

        // Payment status after partial refund
        $isFullRefund = $refundableAmount >= $orderTotal;
        $this->assertFalse($isFullRefund);
    }
}
