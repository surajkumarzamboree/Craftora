<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Database;
use PDO;

class ReportService
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function exportToCsv(array $headers, array $rows): string
    {
        $output = fopen('php://temp', 'r+');

        // Write header
        fputcsv($output, array_values($headers));

        // Write rows with CSV formula injection defense
        foreach ($rows as $row) {
            $sanitizedRow = [];
            foreach ($headers as $key => $title) {
                $val = $row[$key] ?? '';
                if (is_array($val)) {
                    $val = json_encode($val);
                }
                $strVal = (string) $val;

                // Defense against spreadsheet formula injection (=, +, -, @, \t, \r)
                if ($strVal !== '' && in_array($strVal[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                    $strVal = "'" . $strVal;
                }

                $sanitizedRow[] = $strVal;
            }
            fputcsv($output, $sanitizedRow);
        }

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return (string) $csv;
    }

    public function getAdminUsersReport(array $filters = []): array
    {
        $where = ["u.deleted_at IS NULL"];
        $params = [];

        if (!empty($filters['role'])) {
            $where[] = "u.role = :role";
            $params['role'] = $filters['role'];
        }

        if (!empty($filters['status'])) {
            $where[] = "u.status = :status";
            $params['status'] = $filters['status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at, u.last_login_at
            FROM `users` u
            WHERE {$whereClause}
            ORDER BY u.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminSellersReport(array $filters = []): array
    {
        $where = ["u.deleted_at IS NULL"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "sp.verification_status = :status";
            $params['status'] = $filters['status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT sp.id, sp.shop_name, sp.shop_slug, u.name as owner_name, u.email as owner_email,
                   u.phone as owner_phone, sp.city, sp.state, sp.verification_status, sp.created_at,
                   (SELECT COUNT(*) FROM products p WHERE p.seller_id = u.id AND p.deleted_at IS NULL) as total_products,
                   (SELECT COALESCE(SUM(od.subtotal), 0) FROM order_details od WHERE od.seller_id = u.id AND od.fulfillment_status != 'CANCELLED') as total_sales
            FROM `seller_profiles` sp
            INNER JOIN `users` u ON u.id = sp.user_id
            WHERE {$whereClause}
            ORDER BY sp.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminProductsReport(array $filters = []): array
    {
        $where = ["p.deleted_at IS NULL"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "p.status = :status";
            $params['status'] = $filters['status'];
        }

        if (!empty($filters['moderation_status'])) {
            $where[] = "p.moderation_status = :moderation_status";
            $params['moderation_status'] = $filters['moderation_status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT p.id, p.name, p.sku, p.price, p.stock_quantity, p.status, p.moderation_status,
                   p.is_featured, c.name as category_name, sp.shop_name, p.created_at
            FROM `products` p
            INNER JOIN `categories` c ON c.id = p.category_id
            INNER JOIN `seller_profiles` sp ON sp.user_id = p.seller_id
            WHERE {$whereClause}
            ORDER BY p.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminOrdersReport(array $filters = []): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['start_date'])) {
            $where[] = "o.created_at >= :start_date";
            $params['start_date'] = $filters['start_date'] . ' 00:00:00';
        }
        if (!empty($filters['end_date'])) {
            $where[] = "o.created_at <= :end_date";
            $params['end_date'] = $filters['end_date'] . ' 23:59:59';
        }
        if (!empty($filters['order_status'])) {
            $where[] = "o.order_status = :order_status";
            $params['order_status'] = $filters['order_status'];
        }
        if (!empty($filters['payment_status'])) {
            $where[] = "o.payment_status = :payment_status";
            $params['payment_status'] = $filters['payment_status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT o.id, o.order_number, u.name as customer_name, u.email as customer_email,
                   o.subtotal, o.shipping_amount, o.total_amount, o.payment_method,
                   o.payment_status, o.order_status, o.created_at
            FROM `orders` o
            INNER JOIN `users` u ON u.id = o.user_id
            WHERE {$whereClause}
            ORDER BY o.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminSalesReport(array $filters = []): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['start_date'])) {
            $where[] = "o.created_at >= :start_date";
            $params['start_date'] = $filters['start_date'] . ' 00:00:00';
        }
        if (!empty($filters['end_date'])) {
            $where[] = "o.created_at <= :end_date";
            $params['end_date'] = $filters['end_date'] . ' 23:59:59';
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT DATE(o.created_at) as sale_date,
                   COUNT(DISTINCT o.id) as orders_count,
                   SUM(od.quantity) as items_sold,
                   SUM(od.subtotal) as gross_sales,
                   COALESCE(SUM(CASE WHEN o.payment_status = 'PAID' AND od.fulfillment_status != 'CANCELLED' THEN od.subtotal ELSE 0 END), 0) as collected_revenue
            FROM `orders` o
            INNER JOIN `order_details` od ON od.order_id = o.id
            WHERE {$whereClause}
            GROUP BY DATE(o.created_at)
            ORDER BY sale_date DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminCartReport(): array
    {
        $stmt = $this->db->query("
            SELECT c.id, u.name as customer_name, u.email as customer_email,
                   p.name as product_name, c.quantity, p.price,
                   (c.quantity * p.price) as total_value, c.created_at, c.updated_at
            FROM `cart` c
            INNER JOIN `users` u ON u.id = c.user_id
            INNER JOIN `products` p ON p.id = c.product_id
            ORDER BY c.updated_at DESC
        ");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminPaymentsReport(array $filters = []): array
    {
        $where = ["1=1"];
        $params = [];

        if (!empty($filters['status'])) {
            $where[] = "p.status = :status";
            $params['status'] = $filters['status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT p.id, p.transaction_reference, o.order_number, u.name as customer_name,
                   p.payment_method, p.amount, p.currency, p.status, p.paid_at, p.created_at
            FROM `payments` p
            INNER JOIN `orders` o ON o.id = p.order_id
            INNER JOIN `users` u ON u.id = o.user_id
            WHERE {$whereClause}
            ORDER BY p.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAdminOrderStatusReport(): array
    {
        $stmt = $this->db->query("
            SELECT order_status, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total_value
            FROM `orders`
            GROUP BY order_status
            ORDER BY count DESC
        ");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSellerSalesReport(int $sellerId, array $filters = []): array
    {
        $where = ["od.seller_id = :seller_id"];
        $params = ['seller_id' => $sellerId];

        if (!empty($filters['start_date'])) {
            $where[] = "od.created_at >= :start_date";
            $params['start_date'] = $filters['start_date'] . ' 00:00:00';
        }
        if (!empty($filters['end_date'])) {
            $where[] = "od.created_at <= :end_date";
            $params['end_date'] = $filters['end_date'] . ' 23:59:59';
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT DATE(od.created_at) as sale_date,
                   COUNT(od.id) as items_sold_count,
                   SUM(od.quantity) as total_units_sold,
                   SUM(od.subtotal) as gross_sales,
                   COALESCE(SUM(CASE WHEN o.payment_status = 'PAID' AND od.fulfillment_status != 'CANCELLED' THEN od.subtotal ELSE 0 END), 0) as collected_sales
            FROM `order_details` od
            INNER JOIN `orders` o ON o.id = od.order_id
            WHERE {$whereClause}
            GROUP BY DATE(od.created_at)
            ORDER BY sale_date DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSellerProductsReport(int $sellerId): array
    {
        $stmt = $this->db->prepare("
            SELECT p.id, p.name, p.sku, p.price, p.stock_quantity, p.status, p.moderation_status,
                   c.name as category_name,
                   (SELECT COALESCE(SUM(od.quantity), 0) FROM order_details od WHERE od.product_id = p.id AND od.fulfillment_status != 'CANCELLED') as units_sold,
                   (SELECT COALESCE(SUM(od.subtotal), 0) FROM order_details od WHERE od.product_id = p.id AND od.fulfillment_status != 'CANCELLED') as total_revenue
            FROM `products` p
            INNER JOIN `categories` c ON c.id = p.category_id
            WHERE p.seller_id = :seller_id AND p.deleted_at IS NULL
            ORDER BY units_sold DESC
        ");
        $stmt->execute(['seller_id' => $sellerId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getSellerOrdersReport(int $sellerId, array $filters = []): array
    {
        $where = ["od.seller_id = :seller_id"];
        $params = ['seller_id' => $sellerId];

        if (!empty($filters['fulfillment_status'])) {
            $where[] = "od.fulfillment_status = :status";
            $params['status'] = $filters['fulfillment_status'];
        }

        $whereClause = implode(' AND ', $where);
        $stmt = $this->db->prepare("
            SELECT od.id, o.order_number, od.product_name_snapshot, od.sku_snapshot,
                   od.quantity, od.unit_price, od.subtotal, od.fulfillment_status,
                   o.payment_method, o.payment_status, od.created_at
            FROM `order_details` od
            INNER JOIN `orders` o ON o.id = od.order_id
            WHERE {$whereClause}
            ORDER BY od.created_at DESC
        ");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
