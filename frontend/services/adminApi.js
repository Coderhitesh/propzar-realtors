'use client';

/**
 * Admin API client.
 * - Access token lives in memory only (never localStorage).
 * - Refresh token is an httpOnly, SameSite=Strict cookie scoped to /api/v1/auth (set by the API).
 * - On 401 the client silently rotates the refresh token once and retries.
 */
let accessToken = null;
let refreshing = null;
let onUnauthorized = () => {};

export const setAccessToken = (t) => {
  accessToken = t;
};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

export async function refreshSession() {
  if (!refreshing) {
    refreshing = fetch('/api/v1/auth/refresh', { method: 'POST', credentials: 'same-origin' })
      .then(async (r) => {
        if (!r.ok) throw new ApiError('Session expired', r.status);
        const json = await r.json();
        accessToken = json.data.accessToken;
        return json.data;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

async function request(method, path, body, { raw = false, retry = true } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`/api/v1${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 401 && retry && !path.startsWith('/auth/login')) {
    try {
      await refreshSession();
      return request(method, path, body, { raw, retry: false });
    } catch {
      accessToken = null;
      onUnauthorized();
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }
  }

  if (raw) {
    if (!res.ok) throw new ApiError('Request failed', res.status);
    return res;
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new ApiError(json.message || `Request failed (${res.status})`, res.status, json.errors);
  return json;
}

const api = {
  get: (p) => request('GET', p),
  post: (p, b) => request('POST', p, b || {}),
  put: (p, b) => request('PUT', p, b),
  patch: (p, b) => request('PATCH', p, b),
  del: (p) => request('DELETE', p),
  raw: (p) => request('GET', p, undefined, { raw: true }),
  upload: (files, { folder = 'general', alt = '' } = {}) => {
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    fd.append('folder', folder);
    if (alt) fd.append('alt', alt);
    return request('POST', '/admin/media', fd);
  },
};

export const qs = (obj = {}) => {
  const sp = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, v);
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

export default api;
