<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Tests\TestCase;

class MonetaryCalculationTest extends TestCase
{
    public function testPrecisionDecimalAdditionAndSubtotals(): void
    {
        $item1Price = 1450.50;
        $item1Qty = 2;

        $item2Price = 620.25;
        $item2Qty = 3;

        $subtotal1 = round($item1Price * $item1Qty, 2);
        $subtotal2 = round($item2Price * $item2Qty, 2);

        $this->assertEquals(2901.00, $subtotal1);
        $this->assertEquals(1860.75, $subtotal2);

        $grandTotal = $subtotal1 + $subtotal2;
        $this->assertEquals(4761.75, $grandTotal);

        // String representation for API consistency
        $formatted = number_format($grandTotal, 2, '.', '');
        $this->assertEquals('4761.75', $formatted);
    }

    public function testZeroShippingCalculation(): void
    {
        $subtotal = 1250.00;
        $shipping = 0.00;
        $total = $subtotal + $shipping;

        $this->assertEquals(1250.00, $total);
        $this->assertEquals('1250.00', number_format($total, 2, '.', ''));
    }
}
