import { apiClient } from '@/lib/api/client';
import { Category } from '@/types';

export interface CategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  sort_order?: number;
}

export const categoriesApi = {
  async list(search?: string, page: number = 1, limit: number = 50): Promise<{ data: Category[]; meta: any }> {
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    query.set('page', String(page));
    query.set('limit', String(limit));

    const res = await apiClient.get(`/admin/categories?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta,
    };
  },

  async getById(id: number): Promise<Category> {
    const res = await apiClient.get(`/admin/categories/${id}`);
    return res.data.data;
  },

  async create(payload: CategoryPayload): Promise<Category> {
    const res = await apiClient.post('/admin/categories', payload);
    return res.data.data;
  },

  async update(id: number, payload: Partial<CategoryPayload>): Promise<Category> {
    const res = await apiClient.patch(`/admin/categories/${id}`, payload);
    return res.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/admin/categories/${id}`);
  },

  async uploadImage(id: number, file: File): Promise<Category> {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post(`/admin/categories/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },
};
