import { apiClient, clearCsrfToken } from '@/lib/api/client';
import { User } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
}

export const authApi = {
  async getCsrf() {
    const res = await apiClient.get('/auth/csrf');
    return res.data;
  },

  async login(credentials: LoginCredentials): Promise<User> {
    const res = await apiClient.post('/auth/login', credentials);
    return res.data.data.user;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearCsrfToken();
    }
  },

  async me(): Promise<User> {
    const res = await apiClient.get('/auth/me');
    return res.data.data.user;
  },

  async updateProfile(data: { name: string; phone?: string | null }): Promise<User> {
    const res = await apiClient.patch('/auth/profile', data);
    return res.data.data.user;
  },

  async changePassword(data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<void> {
    await apiClient.patch('/auth/change-password', data);
  },
};
