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
const API_CACHE_PREFIX = 'ggf_hse_api_cache_v1:';
const API_CACHE_VERSION = 1;

interface ApiCacheEntry {
  version: number;
  data: unknown;
  updatedAt: number;
}

export type ApiCacheListener = (data: unknown | undefined) => void;

const apiCache = new Map<string, ApiCacheEntry>();
const apiCacheListeners = new Map<string, Set<ApiCacheListener>>();
const apiRequestsInFlight = new Map<string, Promise<unknown>>();
const apiCacheGeneration = new Map<string, number>();

function hashCacheScope(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function getApiCacheKey(path: string, auth = true): string {
  const tokenScope = auth ? getApiToken() ?? 'anonymous' : 'public';
  return `${API_CACHE_PREFIX}${hashCacheScope(tokenScope)}:${hashCacheScope(
    `${API_BASE_URL}${path}`
  )}`;
}

function readApiCacheEntry(key: string): ApiCacheEntry | undefined {
  const memoryEntry = apiCache.get(key);
  if (memoryEntry) return memoryEntry;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return undefined;

    const entry = JSON.parse(raw) as ApiCacheEntry;
    if (entry.version !== API_CACHE_VERSION || !('data' in entry)) {
      localStorage.removeItem(key);
      return undefined;
    }

    apiCache.set(key, entry);
    return entry;
  } catch (error) {
    console.warn('Gagal membaca cache API; data akan dimuat dari backend.', error);
    return undefined;
  }
}

function notifyApiCacheListeners(key: string, data: unknown | undefined) {
  apiCacheListeners.get(key)?.forEach((listener) => listener(data));
}

function writeApiCache(key: string, data: unknown) {
  const entry: ApiCacheEntry = {
    version: API_CACHE_VERSION,
    data,
    updatedAt: Date.now(),
  };

  apiCache.set(key, entry);
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch (error) {
    console.warn(
      'Gagal menyimpan cache API; data tetap tersedia selama halaman terbuka.',
      error
    );
  }
}

export function getCachedApiData<T>(
  path: string,
  options: Pick<ApiRequestOptions, 'auth'> = {}
): T | undefined {
  return readApiCacheEntry(getApiCacheKey(path, options.auth))?.data as
    | T
    | undefined;
}

export function subscribeToApiCache(
  path: string,
  listener: ApiCacheListener,
  options: Pick<ApiRequestOptions, 'auth'> = {}
): () => void {
  const key = getApiCacheKey(path, options.auth);
  const listeners = apiCacheListeners.get(key) ?? new Set<ApiCacheListener>();
  listeners.add(listener);
  apiCacheListeners.set(key, listeners);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) apiCacheListeners.delete(key);
  };
}

function clearApiCache(
  notify = true,
  shouldClear: (key: string) => boolean = () => true
) {
  const keys = new Set([
    ...apiCache.keys(),
    ...apiCacheListeners.keys(),
    ...apiRequestsInFlight.keys(),
  ].filter(shouldClear));

  try {
    Object.keys(localStorage)
      .filter(
        (key) => key.startsWith(API_CACHE_PREFIX) && shouldClear(key)
      )
      .forEach((key) => {
        keys.add(key);
        localStorage.removeItem(key);
      });
  } catch (error) {
    console.warn('Gagal menghapus cache API dari localStorage.', error);
  }

  keys.forEach((key) => {
    apiCacheGeneration.set(key, (apiCacheGeneration.get(key) ?? 0) + 1);
    apiRequestsInFlight.delete(key);
    apiCache.delete(key);
    if (notify) notifyApiCacheListeners(key, undefined);
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (!event.key?.startsWith(API_CACHE_PREFIX)) return;

    if (!event.newValue) {
      apiCacheGeneration.set(
        event.key,
        (apiCacheGeneration.get(event.key) ?? 0) + 1
      );
      apiRequestsInFlight.delete(event.key);
      apiCache.delete(event.key);
      notifyApiCacheListeners(event.key, undefined);
      return;
    }

    try {
      const entry = JSON.parse(event.newValue) as ApiCacheEntry;
      if (entry.version !== API_CACHE_VERSION || !('data' in entry)) return;
      apiCache.set(event.key, entry);
      notifyApiCacheListeners(event.key, entry.data);
    } catch (error) {
      console.warn('Gagal memproses cache API dari tab lain.', error);
    }
  });
}

export function getApiToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setApiToken(token: string | null): void {
  try {
    const previousToken = localStorage.getItem(TOKEN_KEY);
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (token !== previousToken) {
      const publicScope = `${API_CACHE_PREFIX}${hashCacheScope('public')}:`;
      clearApiCache(false, (key) => !key.startsWith(publicScope));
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
  const { method = 'GET', auth = true, signal } = options;
  const cacheableGet = method === 'GET' && signal === undefined;

  if (cacheableGet && !path.startsWith('/auth/')) {
    const cacheKey = getApiCacheKey(path, auth);
    const cachedEntry = readApiCacheEntry(cacheKey);
    const inFlight = apiRequestsInFlight.get(cacheKey);

    if (cachedEntry) {
      if (!inFlight) {
        void revalidateApiCache<T>(cacheKey, () =>
          performApiRequest<T>(path, options)
        ).catch((error) => {
          console.warn('Gagal memperbarui cache API di latar belakang.', error);
        });
      }
      return cachedEntry.data as T;
    }

    return revalidateApiCache<T>(cacheKey, () =>
      performApiRequest<T>(path, options)
    );
  }

  const response = await performApiRequest<T>(path, options);
  if (
    method !== 'GET' &&
    path !== '/auth/login' &&
    path !== '/auth/logout'
  ) {
    clearApiCache();
  }
  return response;
}

function revalidateApiCache<T>(
  cacheKey: string,
  request: () => Promise<T>
): Promise<T> {
  const existingRequest = apiRequestsInFlight.get(cacheKey);
  if (existingRequest) return existingRequest as Promise<T>;

  const generation = apiCacheGeneration.get(cacheKey) ?? 0;
  let requestPromise: Promise<T>;
  requestPromise = request()
    .then((data) => {
      if (generation !== (apiCacheGeneration.get(cacheKey) ?? 0)) {
        if (apiRequestsInFlight.get(cacheKey) === requestPromise) {
          apiRequestsInFlight.delete(cacheKey);
        }
        return revalidateApiCache(cacheKey, request);
      }

      const previousEntry = readApiCacheEntry(cacheKey);
      let changed = !previousEntry;

      if (previousEntry) {
        try {
          changed = JSON.stringify(previousEntry.data) !== JSON.stringify(data);
        } catch (error) {
          console.warn('Gagal membandingkan cache API; cache akan diperbarui.', error);
          changed = true;
        }
      }

      if (changed) {
        writeApiCache(cacheKey, data);
        notifyApiCacheListeners(cacheKey, data);
      }
      return data;
    })
    .finally(() => {
      if (apiRequestsInFlight.get(cacheKey) === requestPromise) {
        apiRequestsInFlight.delete(cacheKey);
      }
    });

  apiRequestsInFlight.set(cacheKey, requestPromise);
  return requestPromise;
}

async function performApiRequest<T>(
  path: string,
  options: ApiRequestOptions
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
