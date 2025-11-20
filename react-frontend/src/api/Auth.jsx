import axios from 'axios';

// Create a single instance for all API calls
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1', // Laravel's v1 API prefix
  withCredentials: true, // allow cookies for auth
});

// Get CSRF token before login/register
export async function getCsrfToken() {
  await axios.get('http://localhost:8000/sanctum/csrf-cookie', { withCredentials: true });
}

// Login function
export async function login(email, password) {
  return await api.post('/login', { email, password });
}

// Signup function (example)
export async function signup(userData) {
  return await api.post('/register', userData);
}

export default api;