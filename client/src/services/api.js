import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'kitc_access_token';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage blocked */
    }
  },
  clear: () => tokenStore.set(null),
};

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 25000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

const refreshAccessToken = async () => {
  if (!refreshing) {
    refreshing = axios
      .post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.accessToken;
        if (token) tokenStore.set(token);
        return token;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const isAuthCall = /\/auth\/(login|register|refresh|logout)$/.test(original.url || '');

    if (status === 401 && !original._retried && !isAuthCall) {
      original._retried = true;
      try {
        const token = await refreshAccessToken();
        if (token) {
          original.headers = { ...(original.headers || {}), Authorization: `Bearer ${token}` };
          return api(original);
        }
      } catch {
        tokenStore.clear();
        window.dispatchEvent(new CustomEvent('kitc:unauthorized'));
      }
    }

    return Promise.reject(error);
  }
);

/** Normalised, human readable error message. */
export const apiError = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.message ||
  (error?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the API running?' : null) ||
  error?.message ||
  fallback;

export const fieldErrors = (error) => {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return {};
  return errors.reduce((acc, item) => ({ ...acc, [item.field]: item.message }), {});
};

export const unwrap = (promise) => promise.then((res) => res.data);

export default api;
