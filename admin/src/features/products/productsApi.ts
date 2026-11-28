import { apiClient } from '@/lib/api/client';
import { Product } from '@/types';

export interface ProductListParams {
  search?: string;
  category_id?: number | string;
  seller_id?: number | string;
  status?: string;
  moderation_status?: string;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const productsApi = {
  async list(params: ProductListParams = {}): Promise<ProductListResponse> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.category_id) query.set('category_id', String(params.category_id));
    if (params.seller_id) query.set('seller_id', String(params.seller_id));
    if (params.status) query.set('status', params.status);
    if (params.moderation_status) query.set('moderation_status', params.moderation_status);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/products?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },

  async getById(id: number): Promise<Product> {
    const res = await apiClient.get(`/admin/products/${id}`);
    return res.data.data;
  },

  async approve(id: number): Promise<Product> {
    const res = await apiClient.patch(`/admin/products/${id}/approve`);
    return res.data.data;
  },

  async reject(id: number, reason: string): Promise<Product> {
    const res = await apiClient.patch(`/admin/products/${id}/reject`, { reason });
    return res.data.data;
  },

  async updateStatus(id: number, status: 'ACTIVE' | 'INACTIVE'): Promise<Product> {
    const res = await apiClient.patch(`/admin/products/${id}/status`, { status });
    return res.data.data;
  },

  async toggleFeatured(id: number, isFeatured: boolean): Promise<Product> {
    const res = await apiClient.patch(`/admin/products/${id}/featured`, { is_featured: isFeatured });
    return res.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/admin/products/${id}`);
  },
};
