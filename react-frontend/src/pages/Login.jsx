
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AcademicCapIcon, ArrowLeftIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { login, getMe } from '../api/Auth';
import { getCsrfToken } from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [form, setForm] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setMsg('');
    setSuccess(false);
    try {
      // Try login flow (login -> get current user)
      const doLoginFlow = async () => {
        await login(form.email, form.password);
        // small delay to allow cookies to be set in some environments
        await new Promise(res => setTimeout(res, 150));
        return await getMe();
      };

      const meRes = await doLoginFlow();
      const role = meRes.data?.user?.role?.toLowerCase();
      setSuccess(true);
      setMsg('Login successful! Preparing your dashboard...');
      // Navigate to loading page and pass the destination route
      setTimeout(() => {
        navigate('/loading', { state: { to: role === 'admin' ? '/admin' : '/student' } });
      }, 600);
    } catch (err) {
      console.error('Login error:', err);
      if (err.code === 'NO_CSRF') {
        setMsg('No CSRF cookie received from the server. Make sure the frontend origin is allowed in backend CORS and SANCTUM_STATEFUL_DOMAINS.');
        setSuccess(false);
        return;
      }
      if (err.response?.status === 419) {
        // Attempt to refresh CSRF cookie and retry once
        setMsg('Session expired or CSRF token mismatch. Refreshing and retrying...');
        try {
          await getCsrfToken();
          await new Promise(res => setTimeout(res, 150));
          const retryMe = await (async () => {
            await login(form.email, form.password);
            await new Promise(res => setTimeout(res, 150));
            return await getMe();
          })();
          const role = retryMe.data?.user?.role?.toLowerCase();
          setSuccess(true);
          setMsg('Login successful! Preparing your dashboard...');
          setTimeout(() => {
            navigate('/loading', { state: { to: role === 'admin' ? '/admin' : '/student' } });
          }, 600);
          return;
        } catch (retryErr) {
          console.error('Retry login error:', retryErr);
          setMsg('Session still invalid. Please refresh the page and try again.');
          setSuccess(false);
        }
      } else if (err.response?.status === 500) {
        setMsg('Server error. Please try again later or contact support.');
      } else if (err.message === 'Network Error') {
        setMsg('Cannot connect to backend. Please check your internet or backend server.');
      } else {
        setMsg(err.response?.data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center space-x-3">
              <a href="/" className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <ArrowLeftIcon className="h-5 w-5" />
              </a>
              <div className="flex items-center space-x-2">
                <AcademicCapIcon className="h-6 w-6" />
                <span className="text-xl font-bold">Welcome Back</span>
              </div>
            </div>
            <p className="text-blue-100 mt-2">Sign in to your eScholarBansud account</p>
          </div>
          <form onSubmit={handleSubmit} method="post" className="p-8 space-y-6">
            <div className="space-y-4">
              <div>
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  Email Address
                </label>
                <input 
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
                  disabled={isLoading}
                  id="email"
                  required
                />
              </div>
              <div>
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  Password
                </label>
                <input 
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
                  disabled={isLoading}
                  id="password"
                  required
                />
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                'Sign In'
              )}
            </motion.button>
            <p className="text-center text-gray-600">
              Don't have an account?{' '}
              <a href="/signup" className="text-blue-600 font-semibold hover:underline">
                Create one here
              </a>
            </p>
          </form>
          {/* Show error message only once, outside the form */}
          {!success && msg && (
            <div className="text-red-600 text-sm mt-2 px-8 pb-4">{msg}</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}