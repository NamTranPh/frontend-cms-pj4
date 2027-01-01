import { fetchClient } from '../../../api/fetchClient';
import type {
  PaymentOrder, AdminPaymentDetail, AdminPaymentStatistics, AdminRefundStatistics, PaymentRefund,
  PaymentFilterParams, RefundFilterParams, ProcessRefundRequest,
} from '../types/payment.types';
import type { PageResult } from '../../../types/common.types';

export const adminPaymentService = {
  getPayments: (params?: PaymentFilterParams) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'ALL') query.set('status', params.status);
    if (params?.gateway) query.set('gateway', params.gateway);
    if (params?.membershipPlanId) query.set('membershipPlanId', params.membershipPlanId);
    if (params?.userId) query.set('userId', params.userId);
    if (params?.fromDate) query.set('fromDate', params.fromDate);
    if (params?.toDate) query.set('toDate', params.toDate);
    if (params?.sortBy) query.set('sortBy', params.sortBy);
    if (params?.sortDir) query.set('sortDir', params.sortDir);
    return fetchClient<PageResult<PaymentOrder>>(`/admin/payments${query.size ? `?${query}` : ''}`);
  },
  getPaymentDetail: (id: string) => fetchClient<AdminPaymentDetail>(`/admin/payments/${id}`),
  syncPaymentStatus: (id: string) => fetchClient<PaymentOrder>(`/admin/payments/${id}/sync`, { method: 'POST' }),
  cancelPendingPayment: (id: string, reason: string) => fetchClient<PaymentOrder>(`/admin/payments/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
  getStatistics: (fromDate?: string, toDate?: string) => {
    const query = new URLSearchParams();
    if (fromDate) query.set('fromDate', fromDate);
    if (toDate) query.set('toDate', toDate);
    return fetchClient<AdminPaymentStatistics>(`/admin/payments/statistics${query.size ? `?${query}` : ''}`);
  },
  getRefunds: (params?: RefundFilterParams) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'ALL') query.set('status', params.status);
    if (params?.paymentOrderId) query.set('paymentOrderId', params.paymentOrderId);
    if (params?.userId) query.set('userId', params.userId);
    if (params?.fromDate) query.set('fromDate', params.fromDate);
    if (params?.toDate) query.set('toDate', params.toDate);
    if (params?.sortBy) query.set('sortBy', params.sortBy);
    if (params?.sortDir) query.set('sortDir', params.sortDir);
    return fetchClient<PageResult<PaymentRefund>>(`/admin/refunds${query.size ? `?${query}` : ''}`);
  },
  getRefundStatistics: (fromDate?: string, toDate?: string) => {
    const query = new URLSearchParams();
    if (fromDate) query.set('fromDate', fromDate);
    if (toDate) query.set('toDate', toDate);
    return fetchClient<AdminRefundStatistics>(`/admin/refunds/statistics${query.size ? `?${query}` : ''}`);
  },
  getRefund: (id: string) => fetchClient<PaymentRefund>(`/admin/refunds/${id}`),
  processRefund: (id: string, data: ProcessRefundRequest) => fetchClient<PaymentRefund>(`/admin/refunds/${id}/process`, { method: 'POST', body: JSON.stringify(data) }),
  rejectRefund: (id: string, adminNote: string) => fetchClient<PaymentRefund>(`/admin/refunds/${id}/reject`, { method: 'POST', body: JSON.stringify({ adminNote }) }),
};
