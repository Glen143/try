import api, { getCsrfToken } from './axios';

// Login function for SPA cookie auth


export const login = async (email, password) => {
  const { xsrf: csrfCookie } = await getCsrfToken();
  await new Promise(res => setTimeout(res, 100));
  if (!csrfCookie) {
    const err = new Error('No CSRF cookie received from server');
    err.code = 'NO_CSRF';
    throw err;
  }
    // Ensure CSRF header is explicitly set from cookie (some environments don't auto-add it)
    const getCookie = (name) => {
      const match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    };
    const xsrf = getCookie('XSRF-TOKEN');
    if (xsrf) api.defaults.headers.common['X-XSRF-TOKEN'] = xsrf;

  await getCsrfToken();  
    return api.post('/api/v1/login', { email, password });
};



export const register = async (data) => {
  await getCsrfToken();
  await new Promise(res => setTimeout(res, 100));
  return api.post('/api/v1/register', data);
};



export const logout = async () => {
  return api.post('/api/v1/logout');
};



export const getMe = async () => {
  return api.get('/api/v1/me');
};