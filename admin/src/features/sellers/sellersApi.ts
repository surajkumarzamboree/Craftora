import { apiClient } from '@/lib/api/client';
import { SellerProfile, Product, OrderItem } from '@/types';

export interface SellerListParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface SellerListResponse {
  data: SellerProfile[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const sellersApi = {
  async list(params: SellerListParams = {}): Promise<SellerListResponse> {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/sellers?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },

  async getById(id: number): Promise<SellerProfile> {
    const res = await apiClient.get(`/admin/sellers/${id}`);
    return res.data.data;
  },

  async approve(id: number): Promise<SellerProfile> {
    const res = await apiClient.patch(`/admin/sellers/${id}/approve`);
    return res.data.data;
  },

  async reject(id: number, reason: string): Promise<SellerProfile> {
    const res = await apiClient.patch(`/admin/sellers/${id}/reject`, { reason });
    return res.data.data;
  },

  async updateStatus(id: number, status: 'ACTIVE' | 'SUSPENDED'): Promise<SellerProfile> {
    const res = await apiClient.patch(`/admin/sellers/${id}/status`, { status });
    return res.data.data;
  },

  async getSellerProducts(id: number, page: number = 1): Promise<{ data: Product[]; meta: any }> {
    const res = await apiClient.get(`/admin/sellers/${id}/products?page=${page}`);
    return {
      data: res.data.data,
      meta: res.data.meta,
    };
  },

  async getSellerOrders(id: number, page: number = 1): Promise<{ data: OrderItem[]; meta: any }> {
    const res = await apiClient.get(`/admin/sellers/${id}/orders?page=${page}`);
    return {
      data: res.data.data,
      meta: res.data.meta,
    };
  },
};
