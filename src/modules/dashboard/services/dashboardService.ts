import { fetchClient } from '../../../api/fetchClient';
import type { StatisticsResult } from '../types/dashboard.types';

export const dashboardService = {
  getStatistics(params: { fromDate?: string; toDate?: string } = {}): Promise<StatisticsResult> {
    const query = new URLSearchParams();
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    return fetchClient<StatisticsResult>(`/admin/statistics${query.size ? `?${query}` : ''}`);
  },
};
