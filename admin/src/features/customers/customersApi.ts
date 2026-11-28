import { apiClient } from '@/lib/api/client';
import { User } from '@/types';

export interface UserListParams {
  role?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const customersApi = {
  async list(params: UserListParams = {}): Promise<UserListResponse> {
    const query = new URLSearchParams();
    query.set('role', params.role || 'CUSTOMER');
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/users?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },

  async getById(id: number): Promise<User> {
    const res = await apiClient.get(`/admin/users/${id}`);
    return res.data.data;
  },

  async updateStatus(id: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<User> {
    const res = await apiClient.patch(`/admin/users/${id}/status`, { status });
    return res.data.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/admin/users/${id}`);
  },
};
