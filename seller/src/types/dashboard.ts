import { SellerOrder } from './order';

export interface SellerOverviewMetrics {
  total_revenue: number | string;
  total_units_sold: number;
  total_orders_count: number;
  active_products_count: number;
  low_stock_products_count: number;
  pending_moderation_count: number;
  rejected_products_count: number;
}

export interface SalesTrendPoint {
  date: string;
  revenue: number;
  units_sold: number;
  orders_count: number;
}

export interface SellerDashboardData {
  overview: SellerOverviewMetrics;
  salesTrend: SalesTrendPoint[];
  recentOrders: SellerOrder[];
}
