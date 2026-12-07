export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: 'CUSTOMER' | 'ADMIN';
};

export type Asset = {
  id: string;
  title: string;
  description: string;
  price: string | number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  slug: string;
  categoryId?: string | null;
  category?: { id: string; name: string; slug: string } | null;
  tags?: string[];
  compatibleSoftware?: string[];
  license?: string;
  version?: string;
  format: string;
  originalFileName: string;
  fileSize: number | string;
  previewUrl: string;
  previewModelUrl?: string | null;
  createdAt: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');
let accessToken: string | null = null;
let refreshRequest: Promise<boolean> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window !== 'undefined') {
    if (token) window.sessionStorage.setItem('vertix_access_token', token);
    else window.sessionStorage.removeItem('vertix_access_token');
  }
}

export function getAccessToken() {
  if (accessToken) return accessToken;
  if (typeof window !== 'undefined') accessToken = window.sessionStorage.getItem('vertix_access_token');
  return accessToken;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const send = () => {
    const headers = new Headers(init.headers);
    if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const token = auth ? getAccessToken() : null;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  };
  let response = await send();
  if (auth && response.status === 401 && await refreshAccessToken()) response = await send();
  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || payload?.message || 'Something went wrong. Please try again.',
      response.status,
      payload?.error?.code,
    );
  }
  return payload as T;
}

export const apiBaseUrl = API_BASE;

async function refreshAccessToken() {
  if (!refreshRequest) {
    refreshRequest = fetch(`${API_BASE}/auth/refresh-token`, { method: 'POST', credentials: 'include' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Session expired');
        const payload = await response.json();
        const token = payload?.data?.accessToken;
        if (!token) throw new Error('Refresh response did not contain an access token');
        setAccessToken(token);
        return true;
      })
      .catch(() => {
        setAccessToken(null);
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('vertix:auth-expired'));
        return false;
      })
      .finally(() => { refreshRequest = null; });
  }
  return refreshRequest;
}
