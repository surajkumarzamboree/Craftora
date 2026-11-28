import axios, { AxiosError } from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

export const api = apiClient;

let csrfTokenCache: string | null = null;
let csrfPromise: Promise<string> | null = null;

export async function fetchCsrfToken(): Promise<string> {
  if (csrfTokenCache) return csrfTokenCache;
  if (!csrfPromise) {
    csrfPromise = apiClient.get('/auth/csrf')
      .then(res => {
        const token = res.data?.data?.csrf_token || res.data?.data?.token || res.data?.csrf_token;
        csrfTokenCache = token;
        return token;
      })
      .catch(err => {
        console.warn('Failed to fetch CSRF token:', err);
        return '';
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

apiClient.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();
  if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const token = await fetchCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 403) {
      const data = error.response.data as { error?: { code?: string } } | undefined;
      if (data?.error?.code === 'CSRF_INVALID' || data?.error?.code === 'CSRF_REQUIRED') {
        csrfTokenCache = null;
      }
    }
    return Promise.reject(error);
  }
);
