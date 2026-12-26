import { env } from '../config/env';
import { ApiError } from './ApiError';
import { getErrorPresentation } from './errorMessages';

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

// Lưu trữ Promise làm mới Token duy nhất để tránh race condition khi nhiều request 401 cùng lúc
let refreshTokenPromise: Promise<string> | null = null;
let isRedirecting = false;

export function handleSessionExpired() {
  if (isRedirecting) return;
  isRedirecting = true;
  localStorage.removeItem('accessToken');
  if (window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
}

async function refreshAdminToken(): Promise<string> {
  if (!refreshTokenPromise) {
    refreshTokenPromise = (async () => {
      try {
        const response = await fetch(`${env.apiUrl}/admin/auth/refresh-token`, {
          method: 'POST',
          credentials: 'include', // Gửi cookie admin_refresh_token
        });

        if (!response.ok) {
          throw new Error('Refresh token thất bại');
        }

        const text = await response.text();
        const json = text ? JSON.parse(text) : {};
        const newAccessToken = json.data?.accessToken || json.accessToken;

        if (!newAccessToken) {
          throw new Error('Không nhận được access token mới');
        }

        localStorage.setItem('accessToken', newAccessToken);
        return newAccessToken;
      } catch (err) {
        handleSessionExpired();
        throw err;
      } finally {
        refreshTokenPromise = null;
      }
    })();
  }
  return refreshTokenPromise;
}

export const fetchClient = async <T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> => {
  const { requiresAuth = true, headers, ...customConfig } = options;
  const token = localStorage.getItem('accessToken');

  const isFormData = customConfig.body instanceof FormData;
  const defaultHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(headers as Record<string, string>),
  };

  // Tự động gắn Bearer Token nếu yêu cầu xác thực
  if (requiresAuth && token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method: options.method || 'GET',
    headers: defaultHeaders,
    credentials: 'include', // Bắt buộc để tự động gửi HttpOnly Refresh Token Cookie
    ...customConfig,
  };

  const send = () => fetch(`${env.apiUrl}${endpoint}`, config).catch(() => {
    const error = new ApiError(0, 'network_error', null);
    error.message = getErrorPresentation(error).message!;
    throw error;
  });
  let response = await send();

  // Xử lý tự động Refresh Token khi gặp lỗi 401 (Hết hạn Token hoặc Bị thu hồi phiên)
  if (response.status === 401 && requiresAuth) {
    try {
      const newAccessToken = await refreshAdminToken();
      (config.headers as Record<string, string>)['Authorization'] = `Bearer ${newAccessToken}`;
      response = await send();
    } catch {
      handleSessionExpired();
      throw new ApiError(401, 'refresh_token_invalid_or_expired', 'Phiên đăng nhập đã hết hạn.');
    }
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuth) {
      handleSessionExpired();
    }
    const errorData: unknown = await response.json().catch(() => null);
    const body = errorData && typeof errorData === 'object' ? errorData as Record<string, unknown> : {};
    const fields = body.errors && typeof body.errors === 'object' && !Array.isArray(body.errors)
      ? Object.fromEntries(Object.entries(body.errors).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
      : {};
    const apiError = new ApiError(
      response.status,
      typeof body.code === 'string' ? body.code : null,
      typeof body.message === 'string' ? body.message : null,
      fields,
    );
    const presentation = getErrorPresentation(apiError);
    apiError.message = presentation.message || Object.values(presentation.fields)[0] || 'Có lỗi xảy ra. Vui lòng thử lại.';
    throw apiError;
  }

  const text = await response.text();
  if (!text) {
    return {} as T;
  }

  let result: any;
  try {
    result = JSON.parse(text);
  } catch {
    result = text;
  }

  if (result && typeof result === 'object' && result.data !== undefined) {
    if (result.pagination) {
      return {
        items: result.data,
        totalItems: result.pagination.totalItems,
        page: result.pagination.page,
        size: result.pagination.limit,
        totalPages: result.pagination.totalPages,
        pagination: result.pagination,
      } as unknown as T;
    }
    return result.data as T;
  }

  return result as T;
};
