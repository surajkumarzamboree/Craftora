import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

let inMemoryCsrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;

export interface NormalizedError {
  message: string;
  code?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1',
  withCredentials: true,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch and cache CSRF token from the backend
 */
export async function getCsrfToken(): Promise<string | null> {
  if (inMemoryCsrfToken) {
    return inMemoryCsrfToken;
  }
  if (!csrfPromise) {
    csrfPromise = apiClient
      .get('/auth/csrf')
      .then((res) => {
        const token = res.data?.data?.csrfToken || res.data?.data?.csrf_token || null;
        inMemoryCsrfToken = token;
        csrfPromise = null;
        return token;
      })
      .catch((err) => {
        csrfPromise = null;
        console.warn('Failed to retrieve CSRF token:', err.message);
        return null;
      });
  }
  return csrfPromise;
}

export function clearCsrfToken(): void {
  inMemoryCsrfToken = null;
}

// Request interceptor: attach CSRF token on mutating HTTP methods
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const method = config.method?.toUpperCase();
  if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const token = await getCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

// Response interceptor: handle 401 unauthenticated and 403 CSRF expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle CSRF mismatch / expiration with single retry
    if (
      error.response?.status === 403 &&
      error.response?.data?.code === 'CSRF_TOKEN_MISMATCH' &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      clearCsrfToken();
      const newToken = await getCsrfToken();
      if (newToken) {
        originalRequest.headers['X-CSRF-Token'] = newToken;
        return apiClient(originalRequest);
      }
    }

    // Normalize error shape
    const normalized: NormalizedError = {
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'An unexpected network or server error occurred.',
      code: error.response?.data?.code,
      status: error.response?.status,
      errors: error.response?.data?.errors,
    };

    return Promise.reject(normalized);
  }
);
