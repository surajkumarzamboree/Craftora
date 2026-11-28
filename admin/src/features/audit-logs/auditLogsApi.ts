import { apiClient } from '@/lib/api/client';
import { AuditLog } from '@/types';

export interface AuditLogListParams {
  action?: string;
  entity_type?: string;
  user_id?: number | string;
  page?: number;
  limit?: number;
}

export interface AuditLogListResponse {
  data: AuditLog[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export const auditLogsApi = {
  async list(params: AuditLogListParams = {}): Promise<AuditLogListResponse> {
    const query = new URLSearchParams();
    if (params.action) query.set('action', params.action);
    if (params.entity_type) query.set('entity_type', params.entity_type);
    if (params.user_id) query.set('user_id', String(params.user_id));
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const res = await apiClient.get(`/admin/audit-logs?${query.toString()}`);
    return {
      data: res.data.data,
      meta: res.data.meta || { total: res.data.data.length, page: 1, limit: 20 },
    };
  },
};
