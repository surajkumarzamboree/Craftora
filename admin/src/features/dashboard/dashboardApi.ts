import { apiClient } from '@/lib/api/client';

export interface AdminOverviewData {
  customers: {
    total: number;
    active: number;
  };
  sellers: {
    total: number;
    approved: number;
    pending: number;
  };
  products: {
    total: number;
    active: number;
    pendingApprovals: number;
    lowStock: number;
    outOfStock: number;
  };
  orders: {
    total: number;
    pending: number;
    processing: number;
    delivered: number;
    cancelled: number;
    grossOrderValue: string;
  };
  financials: {
    collectedRevenue: string;
    pendingPaymentAmount: string;
    refundedAmount: string;
    netRevenue: string;
    currency: string;
  };
}

export interface SalesChartPoint {
  date: string;
  orderCount: number;
  totalSales: string;
  collectedSales: string;
}

export interface RecentOrderRow {
  id: number;
  order_number: string;
  total_amount: string;
  order_status: string;
  payment_status: string;
  payment_method: string;
  created_at: string;
  customer_name: string;
}

export interface TopProductRow {
  product_id: number;
  name: string;
  sku: string;
  total_sold: number;
  total_revenue: string;
}

export interface CategoryDistRow {
  name: string;
  product_count: number;
}

export const dashboardApi = {
  async getOverview(): Promise<AdminOverviewData> {
    const res = await apiClient.get('/admin/dashboard/overview');
    return res.data.data;
  },

  async getSales(days: number = 30): Promise<SalesChartPoint[]> {
    const res = await apiClient.get(`/admin/dashboard/sales?days=${days}`);
    return res.data.data;
  },

  async getRecentOrders(limit: number = 5): Promise<RecentOrderRow[]> {
    const res = await apiClient.get(`/admin/dashboard/recent-orders?limit=${limit}`);
    return res.data.data;
  },

  async getTopProducts(limit: number = 5): Promise<TopProductRow[]> {
    const res = await apiClient.get(`/admin/dashboard/top-products?limit=${limit}`);
    return res.data.data;
  },

  async getCategoryDistribution(): Promise<CategoryDistRow[]> {
    const res = await apiClient.get('/admin/dashboard/category-distribution');
    return res.data.data;
  },
};
