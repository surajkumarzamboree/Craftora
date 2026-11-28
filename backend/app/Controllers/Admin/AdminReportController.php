<?php

declare(strict_types=1);

namespace Craftora\Controllers\Admin;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\ReportService;

class AdminReportController
{
    private ReportService $service;

    public function __construct(ReportService $service)
    {
        $this->service = $service;
    }

    public function users(Request $request): Response
    {
        $data = $this->service->getAdminUsersReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'User ID', 'name' => 'Name', 'email' => 'Email', 'phone' => 'Phone', 'role' => 'Role', 'status' => 'Status', 'created_at' => 'Registered Date', 'last_login_at' => 'Last Login'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_users_report.csv"');
            return $response;
        }

        return Response::success($data, 'Users report retrieved');
    }

    public function sellers(Request $request): Response
    {
        $data = $this->service->getAdminSellersReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'Seller ID', 'shop_name' => 'Shop Name', 'owner_name' => 'Artisan Name', 'owner_email' => 'Email', 'owner_phone' => 'Phone', 'city' => 'City', 'state' => 'State', 'verification_status' => 'Status', 'total_products' => 'Products Count', 'total_sales' => 'Total Sales (INR)'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_sellers_report.csv"');
            return $response;
        }

        return Response::success($data, 'Sellers report retrieved');
    }

    public function products(Request $request): Response
    {
        $data = $this->service->getAdminProductsReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'Product ID', 'name' => 'Product Name', 'sku' => 'SKU', 'price' => 'Price (INR)', 'stock_quantity' => 'Stock', 'status' => 'Status', 'moderation_status' => 'Moderation Status', 'category_name' => 'Category', 'shop_name' => 'Shop Name', 'created_at' => 'Created At'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_products_report.csv"');
            return $response;
        }

        return Response::success($data, 'Products report retrieved');
    }

    public function orders(Request $request): Response
    {
        $data = $this->service->getAdminOrdersReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'Order ID', 'order_number' => 'Order Number', 'customer_name' => 'Customer', 'customer_email' => 'Email', 'subtotal' => 'Subtotal', 'shipping_amount' => 'Shipping', 'total_amount' => 'Total Amount', 'payment_method' => 'Payment Method', 'payment_status' => 'Payment Status', 'order_status' => 'Fulfillment Status', 'created_at' => 'Order Date'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_orders_report.csv"');
            return $response;
        }

        return Response::success($data, 'Orders report retrieved');
    }

    public function sales(Request $request): Response
    {
        $data = $this->service->getAdminSalesReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['sale_date' => 'Date', 'orders_count' => 'Orders Count', 'items_sold' => 'Items Sold', 'gross_sales' => 'Gross Sales', 'collected_revenue' => 'Collected Revenue'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_sales_report.csv"');
            return $response;
        }

        return Response::success($data, 'Sales analytics report retrieved');
    }

    public function cart(Request $request): Response
    {
        $data = $this->service->getAdminCartReport();

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'Cart Item ID', 'customer_name' => 'Customer Name', 'customer_email' => 'Email', 'product_name' => 'Product', 'quantity' => 'Quantity', 'price' => 'Unit Price', 'total_value' => 'Total Value', 'updated_at' => 'Last Updated'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_cart_report.csv"');
            return $response;
        }

        return Response::success($data, 'Active carts report retrieved');
    }

    public function payments(Request $request): Response
    {
        $data = $this->service->getAdminPaymentsReport($request->query());

        if ($request->query('format') === 'csv') {
            $headers = ['id' => 'Payment ID', 'transaction_reference' => 'Transaction Reference', 'order_number' => 'Order Number', 'customer_name' => 'Customer', 'payment_method' => 'Method', 'amount' => 'Amount (INR)', 'status' => 'Status', 'paid_at' => 'Paid At', 'created_at' => 'Created At'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_payments_report.csv"');
            return $response;
        }

        return Response::success($data, 'Payments report retrieved');
    }

    public function orderStatus(Request $request): Response
    {
        $data = $this->service->getAdminOrderStatusReport();

        if ($request->query('format') === 'csv') {
            $headers = ['status' => 'Status', 'count' => 'Order Count', 'percentage' => 'Percentage (%)'];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="admin_order_status_report.csv"');
            return $response;
        }

        return Response::success($data, 'Order fulfillment status distribution retrieved');
    }
}
