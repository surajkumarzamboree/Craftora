import { apiClient } from '@/lib/api/client';

export type ReportType = 'sales' | 'orders' | 'order-status' | 'sellers' | 'products' | 'users' | 'payments';

export const reportsApi = {
  async getReport(type: ReportType, params: Record<string, any> = {}): Promise<any[]> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, String(val));
      }
    });
    query.set('format', 'json');

    const res = await apiClient.get(`/admin/reports/${type}?${query.toString()}`);
    return res.data.data;
  },

  async downloadCsv(type: ReportType, params: Record<string, any> = {}): Promise<void> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, String(val));
      }
    });
    query.set('format', 'csv');

    const res = await apiClient.get(`/admin/reports/${type}?${query.toString()}`, {
      responseType: 'blob',
    });

    // Create a temporary anchor to trigger browser download
    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `craftora_${type}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
