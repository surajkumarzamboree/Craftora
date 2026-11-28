<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Config;
use Craftora\Core\Database;
use PDO;

class DashboardService
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAdminOverview(): array
    {
        $lowStockThreshold = (int) Config::get('app.low_stock_threshold', 5);

        // User stats
        $userStats = $this->db->query("
            SELECT
                COUNT(CASE WHEN role = 'CUSTOMER' THEN 1 END) as total_customers,
                COUNT(CASE WHEN role = 'CUSTOMER' AND status = 'ACTIVE' THEN 1 END) as active_customers,
                COUNT(CASE WHEN role = 'SELLER' THEN 1 END) as total_sellers
            FROM `users`
            WHERE `deleted_at` IS NULL
        ")->fetch(PDO::FETCH_ASSOC);

        // Seller verification stats
        $sellerStats = $this->db->query("
            SELECT
                COUNT(CASE WHEN verification_status = 'APPROVED' THEN 1 END) as approved_sellers,
                COUNT(CASE WHEN verification_status = 'PENDING' THEN 1 END) as pending_sellers
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.id = sp.user_id
            WHERE u.deleted_at IS NULL
        ")->fetch(PDO::FETCH_ASSOC);

        // Product stats
        $productStats = $this->db->prepare("
            SELECT
                COUNT(*) as total_products,
                COUNT(CASE WHEN status = 'ACTIVE' AND moderation_status = 'APPROVED' THEN 1 END) as active_products,
                COUNT(CASE WHEN moderation_status = 'PENDING' THEN 1 END) as pending_approvals,
                COUNT(CASE WHEN stock_quantity > 0 AND stock_quantity <= :threshold THEN 1 END) as low_stock_products,
                COUNT(CASE WHEN stock_quantity = 0 THEN 1 END) as out_of_stock_products
            FROM `products`
            WHERE `deleted_at` IS NULL
        ");
        $productStats->execute(['threshold' => $lowStockThreshold]);
        $prodRow = $productStats->fetch(PDO::FETCH_ASSOC);

        // Order stats
        $orderStats = $this->db->query("
            SELECT
                COUNT(*) as total_orders,
                COUNT(CASE WHEN order_status = 'PENDING' THEN 1 END) as pending_orders,
                COUNT(CASE WHEN order_status IN ('CONFIRMED', 'PROCESSING') THEN 1 END) as processing_orders,
                COUNT(CASE WHEN order_status = 'DELIVERED' THEN 1 END) as delivered_orders,
                COUNT(CASE WHEN order_status IN ('CANCELLED', 'PARTIALLY_CANCELLED') THEN 1 END) as cancelled_orders,
                COALESCE(SUM(total_amount), 0) as gross_order_value
            FROM `orders`
        ")->fetch(PDO::FETCH_ASSOC);

        // Revenue stats from payments & adjustments
        $paymentStats = $this->db->query("
            SELECT
                COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0) as collected_revenue,
                COALESCE(SUM(CASE WHEN status = 'PENDING' THEN amount ELSE 0 END), 0) as pending_payment_amount
            FROM `payments`
        ")->fetch(PDO::FETCH_ASSOC);

        $adjustmentStats = $this->db->query("
            SELECT COALESCE(SUM(amount), 0) as refunded_amount
            FROM `payment_adjustments`
            WHERE `adjustment_type` IN ('REFUND', 'PARTIAL_REFUND')
        ")->fetch(PDO::FETCH_ASSOC);

        $collected = (float) $paymentStats['collected_revenue'];
        $refunded = (float) $adjustmentStats['refunded_amount'];
        $netCollected = $collected - $refunded;

        return [
            'customers' => [
                'total' => (int) $userStats['total_customers'],
                'active' => (int) $userStats['active_customers'],
            ],
            'sellers' => [
                'total' => (int) $userStats['total_sellers'],
                'approved' => (int) $sellerStats['approved_sellers'],
                'pending' => (int) $sellerStats['pending_sellers'],
            ],
            'products' => [
                'total' => (int) $prodRow['total_products'],
                'active' => (int) $prodRow['active_products'],
                'pendingApprovals' => (int) $prodRow['pending_approvals'],
                'lowStock' => (int) $prodRow['low_stock_products'],
                'outOfStock' => (int) $prodRow['out_of_stock_products'],
            ],
            'orders' => [
                'total' => (int) $orderStats['total_orders'],
                'pending' => (int) $orderStats['pending_orders'],
                'processing' => (int) $orderStats['processing_orders'],
                'delivered' => (int) $orderStats['delivered_orders'],
                'cancelled' => (int) $orderStats['cancelled_orders'],
                'grossOrderValue' => number_format((float) $orderStats['gross_order_value'], 2, '.', ''),
            ],
            'financials' => [
                'collectedRevenue' => number_format($collected, 2, '.', ''),
                'pendingPaymentAmount' => number_format((float) $paymentStats['pending_payment_amount'], 2, '.', ''),
                'refundedAmount' => number_format($refunded, 2, '.', ''),
                'netRevenue' => number_format($netCollected, 2, '.', ''),
                'currency' => 'INR',
            ],
        ];
    }

    public function getAdminSalesChart(int $days = 30): array
    {
        $stmt = $this->db->prepare("
            SELECT DATE(created_at) as date,
                   COUNT(*) as order_count,
                   COALESCE(SUM(total_amount), 0) as total_sales,
                   COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN total_amount ELSE 0 END), 0) as collected_sales
            FROM `orders`
            WHERE `created_at` >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
            GROUP BY DATE(created_at)
            ORDER BY date ASC
        ");
        $stmt->execute(['days' => $days]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(function ($row) {
            return [
                'date' => $row['date'],
                'orderCount' => (int) $row['order_count'],
                'totalSales' => number_format((float) $row['total_sales'], 2, '.', ''),
                'collectedSales' => number_format((float) $row['collected_sales'], 2, '.', ''),
            ];
        }, $rows);
    }

    public function getAdminCategoryDistribution(): array
    {
        $stmt = $this->db->query("
            SELECT c.name, COUNT(p.id) as product_count
            FROM `categories` c
            LEFT JOIN `products` p ON p.category_id = c.id AND p.deleted_at IS NULL
            WHERE c.deleted_at IS NULL
            GROUP BY c.id, c.name
            ORDER BY product_count DESC, c.name ASC
        ");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminRecentOrders(int $limit = 5): array
    {
        $stmt = $this->db->prepare("
            SELECT o.id, o.order_number, o.total_amount, o.order_status, o.payment_status, o.payment_method, o.created_at,
                   u.name as customer_name
            FROM `orders` o
            INNER JOIN `users` u ON u.id = o.user_id
            ORDER BY o.created_at DESC
            LIMIT {$limit}
        ");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminTopProducts(int $limit = 5): array
    {
        $stmt = $this->db->prepare("
            SELECT od.product_id, od.product_name_snapshot as name, od.sku_snapshot as sku,
                   SUM(od.quantity) as total_sold,
                   SUM(od.subtotal) as total_revenue
            FROM `order_details` od
            WHERE od.fulfillment_status != 'CANCELLED'
            GROUP BY od.product_id, od.product_name_snapshot, od.sku_snapshot
            ORDER BY total_sold DESC
            LIMIT {$limit}
        ");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSellerOverview(int $sellerId): array
    {
        $lowStockThreshold = (int) Config::get('app.low_stock_threshold', 5);

        // Product stats scoped to seller
        $prodStmt = $this->db->prepare("
            SELECT
                COUNT(*) as total_products,
                COUNT(CASE WHEN status = 'ACTIVE' AND moderation_status = 'APPROVED' THEN 1 END) as active_products,
                COUNT(CASE WHEN status = 'DRAFT' THEN 1 END) as draft_products,
                COUNT(CASE WHEN moderation_status = 'PENDING' THEN 1 END) as pending_approvals,
                COUNT(CASE WHEN moderation_status = 'REJECTED' THEN 1 END) as rejected_products,
                COUNT(CASE WHEN stock_quantity > 0 AND stock_quantity <= :threshold THEN 1 END) as low_stock_products,
                COUNT(CASE WHEN stock_quantity = 0 THEN 1 END) as out_of_stock_products
            FROM `products`
            WHERE `seller_id` = :seller_id AND `deleted_at` IS NULL
        ");
        $prodStmt->execute(['threshold' => $lowStockThreshold, 'seller_id' => $sellerId]);
        $prodStats = $prodStmt->fetch(PDO::FETCH_ASSOC);

        // Order items stats scoped to seller
        $orderStmt = $this->db->prepare("
            SELECT
                COUNT(*) as total_order_items,
                COUNT(CASE WHEN od.fulfillment_status = 'PENDING' THEN 1 END) as pending_items,
                COUNT(CASE WHEN od.fulfillment_status IN ('CONFIRMED', 'PROCESSING') THEN 1 END) as processing_items,
                COUNT(CASE WHEN od.fulfillment_status = 'DELIVERED' THEN 1 END) as delivered_items,
                COUNT(CASE WHEN od.fulfillment_status = 'CANCELLED' THEN 1 END) as cancelled_items,
                COALESCE(SUM(od.subtotal), 0) as gross_sales,
                COALESCE(SUM(CASE WHEN o.payment_status = 'PAID' AND od.fulfillment_status != 'CANCELLED' THEN od.subtotal ELSE 0 END), 0) as collected_sales
            FROM `order_details` od
            INNER JOIN `orders` o ON o.id = od.order_id
            WHERE od.seller_id = :seller_id
        ");
        $orderStmt->execute(['seller_id' => $sellerId]);
        $orderStats = $orderStmt->fetch(PDO::FETCH_ASSOC);

        return [
            'products' => [
                'total' => (int) $prodStats['total_products'],
                'active' => (int) $prodStats['active_products'],
                'draft' => (int) $prodStats['draft_products'],
                'pendingApprovals' => (int) $prodStats['pending_approvals'],
                'rejected' => (int) $prodStats['rejected_products'],
                'lowStock' => (int) $prodStats['low_stock_products'],
                'outOfStock' => (int) $prodStats['out_of_stock_products'],
            ],
            'fulfillment' => [
                'totalOrderItems' => (int) $orderStats['total_order_items'],
                'pending' => (int) $orderStats['pending_items'],
                'processing' => (int) $orderStats['processing_items'],
                'delivered' => (int) $orderStats['delivered_items'],
                'cancelled' => (int) $orderStats['cancelled_items'],
            ],
            'sales' => [
                'grossSales' => number_format((float) $orderStats['gross_sales'], 2, '.', ''),
                'collectedSales' => number_format((float) $orderStats['collected_sales'], 2, '.', ''),
                'currency' => 'INR',
            ],
        ];
    }

    public function getSellerRecentOrders(int $sellerId, int $limit = 5): array
    {
        $stmt = $this->db->prepare("
            SELECT od.id, od.order_id, od.product_name_snapshot, od.quantity, od.subtotal, od.fulfillment_status,
                   o.order_number, o.payment_method, o.payment_status, od.created_at
            FROM `order_details` od
            INNER JOIN `orders` o ON o.id = od.order_id
            WHERE od.seller_id = :seller_id
            ORDER BY od.created_at DESC
            LIMIT {$limit}
        ");
        $stmt->execute(['seller_id' => $sellerId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSellerSalesChart(int $sellerId, int $days = 30): array
    {
        $stmt = $this->db->prepare("
            SELECT DATE(od.created_at) as date,
                   COUNT(od.id) as item_count,
                   COALESCE(SUM(od.subtotal), 0) as total_sales
            FROM `order_details` od
            WHERE od.seller_id = :seller_id
              AND od.fulfillment_status != 'CANCELLED'
              AND od.created_at >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
            GROUP BY DATE(od.created_at)
            ORDER BY date ASC
        ");
        $stmt->execute(['seller_id' => $sellerId, 'days' => $days]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(function ($row) {
            return [
                'date' => $row['date'],
                'itemCount' => (int) $row['item_count'],
                'totalSales' => number_format((float) $row['total_sales'], 2, '.', ''),
            ];
        }, $rows);
    }
}
