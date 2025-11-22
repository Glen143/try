import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
});

// Helper to get CSRF cookie and ensure it's set before login
export const getCsrfToken = async () => {
  await api.get('/sanctum/csrf-cookie');
  // Wait a tick to ensure cookies are set (fixes race condition in some browsers)
  await new Promise(res => setTimeout(res, 100));
  // Diagnostic: return current csrf and session cookies (if available)
  try {
    const getCookie = (name) => {
      const match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    };
    const xsrf = getCookie('XSRF-TOKEN');
    const laravelSession = getCookie(document.cookie.includes('laravel_session') ? 'laravel_session' : '');
    // eslint-disable-next-line no-console
    console.debug('CSRF cookie after /sanctum/csrf-cookie', { xsrf, laravelSession });
    return { xsrf, laravelSession };
  } catch (e) {
    return { xsrf: null, laravelSession: null };
  }
};

// Ensure X-XSRF-TOKEN is present on requests (fallback for strict environments)
api.interceptors.request.use((config) => {
  try {
    const match = document.cookie.match(new RegExp('(^|; )XSRF-TOKEN=([^;]*)'));
    if (match && !config.headers['X-XSRF-TOKEN']) {
      config.headers['X-XSRF-TOKEN'] = decodeURIComponent(match[2]);
    }
  } catch (e) {
    // ignore in non-browser envs
  }
  return config;
});

export default api;
