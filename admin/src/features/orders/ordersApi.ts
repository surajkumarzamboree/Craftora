import { apiClient } from '@/lib/api/client';
import { Order, OrderHistoryEntry } from '@/types';

export interface OrderListParams {
  search?: string;
  status?: string;
  payment_status?: string;
  from_date?: string;
  to_date?: string;
  page?: number;
  limit?: number;
}

export interface OrderListResponse {
  data: Order[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const ordersApi = {
  async list(params: OrderListParams = {}): Promise<OrderListResponse> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.status) query.set('status', params.status);
    if (params.payment_status) query.set('payment_status', params.payment_status);
    if (params.from_date) query.set('from_date', params.from_date);
    if (params.to_date) query.set('to_date', params.to_date);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/orders?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },

  async getById(id: number): Promise<Order> {
    const res = await apiClient.get(`/admin/orders/${id}`);
    return res.data.data;
  },

  async updateItemStatus(
    orderId: number,
    itemId: number,
    status: string,
    remarks?: string
  ): Promise<Order> {
    const res = await apiClient.patch(`/admin/orders/${orderId}/items/${itemId}/status`, {
      status,
      remarks,
    });
    return res.data.data;
  },

  async cancelOrder(id: number, reason?: string): Promise<Order> {
    const res = await apiClient.post(`/admin/orders/${id}/cancel`, { reason });
    return res.data.data;
  },

  async getHistory(id: number): Promise<OrderHistoryEntry[]> {
    const res = await apiClient.get(`/admin/orders/${id}/history`);
    return res.data.data;
  },
};
