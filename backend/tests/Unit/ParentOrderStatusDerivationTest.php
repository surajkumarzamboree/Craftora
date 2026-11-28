<?php

declare(strict_types=1);

namespace Craftora\Tests\Unit;

use Craftora\Enums\OrderStatus;
use Craftora\Tests\TestCase;

class ParentOrderStatusDerivationTest extends TestCase
{
    public function testAllItemsPendingDerivesPending(): void
    {
        $items = ['PENDING', 'PENDING'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::PENDING, $status);
    }

    public function testAllItemsDeliveredDerivesDelivered(): void
    {
        $items = ['DELIVERED', 'DELIVERED', 'DELIVERED'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::DELIVERED, $status);
    }

    public function testAllItemsCancelledDerivesCancelled(): void
    {
        $items = ['CANCELLED', 'CANCELLED'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::CANCELLED, $status);
    }

    public function testMixedShippedAndPendingDerivesPartiallyShipped(): void
    {
        $items = ['SHIPPED', 'PENDING'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::PARTIALLY_SHIPPED, $status);
    }

    public function testMixedDeliveredAndProcessingDerivesPartiallyDelivered(): void
    {
        $items = ['DELIVERED', 'PROCESSING'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::PARTIALLY_DELIVERED, $status);
    }

    public function testOneItemCancelledAndRemainingDeliveredDerivesPartiallyCancelled(): void
    {
        $items = ['CANCELLED', 'DELIVERED'];
        $status = OrderStatus::deriveFromItemStatuses($items);
        $this->assertEquals(OrderStatus::PARTIALLY_CANCELLED, $status);
    }
}
