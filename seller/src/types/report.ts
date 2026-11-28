export interface SalesReportRow {
  sale_date: string;
  items_sold_count: number;
  total_units_sold: number;
  gross_sales: number | string;
  collected_sales: number | string;
}

export interface ProductsReportRow {
  id: number;
  name: string;
  sku: string;
  price: number | string;
  stock_quantity: number;
  status: string;
  category_name?: string;
  units_sold: number;
  total_revenue: number | string;
}

export interface OrdersReportRow {
  id: number;
  order_number: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  quantity: number;
  unit_price: number | string;
  subtotal: number | string;
  fulfillment_status: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
}
