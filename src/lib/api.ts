const DEFAULT_API_BASE_URL = 'http://localhost:8000/api';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL
).replace(/\/$/, '');

export const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL, window.location.origin).origin;
  } catch {
    return API_BASE_URL.replace(/\/api$/, '');
  }
})();

const TOKEN_KEY = 'ggf_hse_api_token';

export function getApiToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setApiToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch (error) {
    console.error('Gagal menyimpan token API:', error);
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, headers = {}, auth = true, signal } = options;

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const requestToken = auth ? getApiToken() : null;
  if (requestToken) {
    finalHeaders.Authorization = `Bearer ${requestToken}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: payload,
      signal,
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server. Pastikan backend HSE sedang berjalan.',
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const record =
      data && typeof data === 'object'
        ? (data as Record<string, unknown>)
        : ({} as Record<string, unknown>);

    const message =
      typeof record.message === 'string'
        ? record.message
        : `Permintaan gagal (${response.status}).`;

    const errors =
      record.errors && typeof record.errors === 'object'
        ? (record.errors as Record<string, string[]>)
        : undefined;

    if (response.status === 401 && requestToken) {
      // Abaikan 401 dari request lama yang memakai token sebelum login ulang,
      // agar respons terlambat tidak menghapus sesi baru.
      if (getApiToken() === requestToken) {
        setApiToken(null);
        unauthorizedHandler?.();
      }
    }

    throw new ApiError(message, response.status, errors);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...options, method: 'POST', body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...options, method: 'PUT', body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...options, method: 'DELETE' }),

  upload: <T>(
    path: string,
    formData: FormData,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...options, method: 'POST', body: formData }),
};

/**
 * Backend menyimpan file sebagai path relatif (/storage/...). Ubah menjadi URL
 * absolut agar dapat dimuat dari origin frontend.
 */
export function resolveFileUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('data:') || /^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return `${API_ORIGIN}${url}`;
  return `${API_ORIGIN}/${url}`;
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.errors) {
      const firstMessage = Object.values(error.errors)[0]?.[0];
      if (firstMessage) return firstMessage;
    }
    return error.message;
  }

  if (error instanceof Error) return error.message;

  return 'Terjadi kesalahan yang tidak diketahui.';
}
