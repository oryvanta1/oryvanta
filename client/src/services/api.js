export const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
export const JWT_TOKEN_STORAGE_KEY = 'oryvanta_jwt_token_v1';

export function getAuthToken() {
  try {
    return localStorage.getItem(JWT_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(JWT_TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(JWT_TOKEN_STORAGE_KEY);
  }
}

/**
 * Sends a JSON API request and throws a descriptive error for non-2xx responses.
 * Network errors (e.g. backend offline) throw with `err.isNetworkError = true`.
 */
export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers,
    });
  } catch (networkErr) {
    const err = new Error('Backend server unreachable.');
    err.isNetworkError = true;
    err.cause = networkErr;
    throw err;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}
