// Get current authenticated user
export const getCurrentUser = async () => {
  return api.get('/v1/me');
};
import axios from 'axios';

// Create a single instance for all API calls
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  withCredentials: true, // Ensures cookies are sent with requests
});

// Add a request interceptor to include CSRF token in headers
api.interceptors.request.use((config) => {
  const csrfToken = document.cookie
    .split('; ')
    .find((row) => row.startsWith('XSRF-TOKEN='))
    ?.split('=')[1];

  if (csrfToken) {
    config.headers['X-XSRF-TOKEN'] = decodeURIComponent(csrfToken);
  }

  return config;
});

// Get CSRF token before login/register
export const getCsrfToken = async () => {
  try {
    await api.get('/sanctum/csrf-cookie'); // Fetch CSRF token
    // Add a slight delay to ensure the token is fully set
    await new Promise((resolve) => setTimeout(resolve, 100));
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
  }
};

// Login function
export const login = async (credentials) => {
  try {
    await getCsrfToken(); // Ensure CSRF token is fetched
    // Send credentials as JSON
    return await api.post('/v1/login', credentials, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export default api;
