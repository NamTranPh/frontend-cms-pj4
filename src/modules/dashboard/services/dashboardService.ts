import { fetchClient } from '../../../api/fetchClient';
import type { AdminDashboardResult } from '../types/dashboard.types';

export const dashboardService = {
  getDashboard(params: { fromDate?: string; toDate?: string } = {}): Promise<AdminDashboardResult> {
    const query = new URLSearchParams();
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    return fetchClient<AdminDashboardResult>(`/admin/dashboard${query.size ? `?${query}` : ''}`);
  },
};
