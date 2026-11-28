<?php

declare(strict_types=1);

namespace Craftora\Enums;

enum OrderStatus: string
{
    case PENDING = 'PENDING';
    case CONFIRMED = 'CONFIRMED';
    case PROCESSING = 'PROCESSING';
    case PARTIALLY_SHIPPED = 'PARTIALLY_SHIPPED';
    case SHIPPED = 'SHIPPED';
    case PARTIALLY_DELIVERED = 'PARTIALLY_DELIVERED';
    case DELIVERED = 'DELIVERED';
    case PARTIALLY_CANCELLED = 'PARTIALLY_CANCELLED';
    case CANCELLED = 'CANCELLED';

    /**
     * Derive master order status from item fulfillment statuses.
     *
     * @param string[] $itemStatuses
     */
    public static function deriveFromItemStatuses(array $itemStatuses): self
    {
        if (empty($itemStatuses)) {
            return self::PENDING;
        }

        $totalItems = count($itemStatuses);
        $counts = array_count_values($itemStatuses);

        $cancelledCount = $counts['CANCELLED'] ?? 0;
        $deliveredCount = $counts['DELIVERED'] ?? 0;
        $shippedCount = $counts['SHIPPED'] ?? 0;
        $processingCount = $counts['PROCESSING'] ?? 0;
        $confirmedCount = $counts['CONFIRMED'] ?? 0;
        $pendingCount = $counts['PENDING'] ?? 0;

        // All items cancelled
        if ($cancelledCount === $totalItems) {
            return self::CANCELLED;
        }

        // Active items (excluding cancelled items)
        $activeCount = $totalItems - $cancelledCount;

        // All active items delivered
        if ($deliveredCount === $activeCount && $deliveredCount > 0) {
            return $cancelledCount > 0 ? self::PARTIALLY_CANCELLED : self::DELIVERED;
        }

        // Some delivered
        if ($deliveredCount > 0) {
            return self::PARTIALLY_DELIVERED;
        }

        // All active items shipped
        if ($shippedCount === $activeCount && $shippedCount > 0) {
            return $cancelledCount > 0 ? self::PARTIALLY_CANCELLED : self::SHIPPED;
        }

        // Some shipped
        if ($shippedCount > 0) {
            return self::PARTIALLY_SHIPPED;
        }

        // Some processing
        if ($processingCount > 0) {
            return self::PROCESSING;
        }

        // Some confirmed
        if ($confirmedCount > 0) {
            return self::CONFIRMED;
        }

        if ($cancelledCount > 0) {
            return self::PARTIALLY_CANCELLED;
        }

        return self::PENDING;
    }
}
