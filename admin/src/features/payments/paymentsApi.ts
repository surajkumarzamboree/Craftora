import { apiClient } from '@/lib/api/client';
import { PaymentRecord } from '@/types';

export interface PaymentListParams {
  status?: string;
  payment_method?: string;
  page?: number;
  limit?: number;
}

export interface PaymentListResponse {
  data: PaymentRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const paymentsApi = {
  async list(params: PaymentListParams = {}): Promise<PaymentListResponse> {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.payment_method) query.set('payment_method', params.payment_method);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/payments?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },

  async getById(id: number): Promise<PaymentRecord> {
    const res = await apiClient.get(`/admin/payments/${id}`);
    return res.data.data;
  },

  async updateStatus(id: number, status: 'PAID' | 'REFUNDED' | 'FAILED'): Promise<PaymentRecord> {
    const res = await apiClient.patch(`/admin/payments/${id}/status`, { status });
    return res.data.data;
  },

  async confirmCod(id: number): Promise<PaymentRecord> {
    const res = await apiClient.patch(`/admin/payments/${id}/confirm-cod`);
    return res.data.data;
  },
};
