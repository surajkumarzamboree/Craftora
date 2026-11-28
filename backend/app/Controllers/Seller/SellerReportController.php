<?php

declare(strict_types=1);

namespace Craftora\Controllers\Seller;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Services\ReportService;

class SellerReportController
{
    private ReportService $service;

    public function __construct(ReportService $service)
    {
        $this->service = $service;
    }

    public function sales(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $data = $this->service->getSellerSalesReport((int) $user['id'], $request->query());

        if ($request->query('format') === 'csv') {
            $headers = [
                'sale_date' => 'Date',
                'items_sold_count' => 'Items Count',
                'total_units_sold' => 'Units Sold',
                'gross_sales' => 'Gross Sales (INR)',
                'collected_sales' => 'Collected Sales (INR)',
            ];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="seller_sales_report.csv"');
            return $response;
        }

        return Response::success($data, 'Seller sales report retrieved');
    }

    public function products(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $data = $this->service->getSellerProductsReport((int) $user['id']);

        if ($request->query('format') === 'csv') {
            $headers = [
                'id' => 'Product ID',
                'name' => 'Product Name',
                'sku' => 'SKU',
                'price' => 'Price (INR)',
                'stock_quantity' => 'Current Stock',
                'status' => 'Status',
                'category_name' => 'Category',
                'units_sold' => 'Units Sold',
                'total_revenue' => 'Total Revenue (INR)',
            ];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="seller_products_report.csv"');
            return $response;
        }

        return Response::success($data, 'Seller products performance report retrieved');
    }

    public function orders(Request $request): Response
    {
        $user = $request->getAttribute('user');
        $data = $this->service->getSellerOrdersReport((int) $user['id'], $request->query());

        if ($request->query('format') === 'csv') {
            $headers = [
                'id' => 'Item ID',
                'order_number' => 'Order Number',
                'product_name_snapshot' => 'Product Name',
                'sku_snapshot' => 'SKU',
                'quantity' => 'Quantity',
                'unit_price' => 'Unit Price',
                'subtotal' => 'Subtotal',
                'fulfillment_status' => 'Fulfillment Status',
                'payment_method' => 'Payment Method',
                'payment_status' => 'Payment Status',
                'created_at' => 'Order Date',
            ];
            $csv = $this->service->exportToCsv($headers, $data);
            $response = new Response($csv, 200);
            $response->header('Content-Type', 'text/csv; charset=utf-8')
                     ->header('Content-Disposition', 'attachment; filename="seller_orders_report.csv"');
            return $response;
        }

        return Response::success($data, 'Seller orders report retrieved');
    }
}
