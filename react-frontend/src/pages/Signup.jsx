import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AcademicCapIcon, 
  ArrowLeftIcon,
  UserIcon,
  EnvelopeIcon,
  LockClosedIcon,
  PhoneIcon,
  MapPinIcon,
  IdentificationIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import api, { getCsrfToken } from '../api/axios';

export default function Signup(){
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    address: '',
    student_id: ''
  });
  const [msg, setMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleSubmit(e){
    e.preventDefault();
    setIsLoading(true);
    setMsg('');
    
    try{
      await getCsrfToken();
      const res = await api.post('/register', form, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setMsg(res.data.message);
      setShowSuccess(true);
      if (res.data.message.includes('success')) {
        setForm({
          name: '',
          email: '',
          password: '',
          password_confirmation: '',
          phone: '',
          address: '',
          student_id: ''
        });
      }
    }catch(err){ 
      setMsg(err.response?.data?.message || 'Registration failed'); 
      setShowSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }

  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full relative z-10"
      >
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-10">
              <div className="flex items-center space-x-3 mb-4">
                <a href="/" className="hover:bg-white/20 p-2 rounded-full transition-all duration-300">
                  <ArrowLeftIcon className="h-5 w-5" />
                </a>
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-xl">
                    <AcademicCapIcon className="h-7 w-7" />
                  </div>
                  <span className="text-2xl font-bold">Join eScholarBansud</span>
                </div>
              </div>
              <p className="text-blue-100 text-lg">Create your account and start your scholarship journey today</p>
            </div>
          </div>

          {/* Form */}
          <motion.form 
            onSubmit={handleSubmit} 
            className="p-8 space-y-6"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp} className="grid md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <UserIcon className="h-4 w-4 text-blue-600" />
                  Full Name
                </label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>

              {/* Student ID */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <IdentificationIcon className="h-4 w-4 text-blue-600" />
                  Student ID
                </label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Your student ID"
                    value={form.student_id}
                    onChange={e => setForm({...form, student_id: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <IdentificationIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </motion.div>

            {/* Email */}
            <motion.div variants={fadeInUp} className="space-y-2">
              <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                <EnvelopeIcon className="h-4 w-4 text-blue-600" />
                Email Address
              </label>
              <div className="relative">
                <input 
                  type="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                  required
                  disabled={isLoading}
                />
                <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid md:grid-cols-2 gap-6">
              {/* Phone */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <PhoneIcon className="h-4 w-4 text-blue-600" />
                  Phone Number
                </label>
                <div className="relative">
                  <input 
                    type="tel"
                    placeholder="Your phone number"
                    value={form.phone}
                    onChange={e => setForm({...form, phone: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <MapPinIcon className="h-4 w-4 text-blue-600" />
                  Address
                </label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Your complete address"
                    value={form.address}
                    onChange={e => setForm({...form, address: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid md:grid-cols-2 gap-6">
              {/* Password */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <LockClosedIcon className="h-4 w-4 text-blue-600" />
                  Password
                </label>
                <div className="relative">
                  <input 
                    type="password"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <LockClosedIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
                  <LockClosedIcon className="h-4 w-4 text-blue-600" />
                  Confirm Password
                </label>
                <div className="relative">
                  <input 
                    type="password"
                    placeholder="Confirm your password"
                    value={form.password_confirmation}
                    onChange={e => setForm({...form, password_confirmation: e.target.value})}
                    className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    required
                    disabled={isLoading}
                  />
                  <LockClosedIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.button
              variants={fadeInUp}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              <span className="relative flex items-center justify-center gap-3">
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating Your Account...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="h-5 w-5" />
                    Create Account
                  </>
                )}
              </span>
            </motion.button>

            {/* Success/Error Message */}
            {msg && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border text-sm ${
                  showSuccess
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {showSuccess ? (
                    <CheckCircleIcon className="h-5 w-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <div className="w-5 h-5 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs">!</span>
                    </div>
                  )}
                  <span>{msg}</span>
                </div>
              </motion.div>
            )}

            {/* Login Link */}
            <motion.div variants={fadeInUp} className="text-center pt-4">
              <p className="text-gray-600">
                Already have an account?{' '}
                <a 
                  href="/login" 
                  className="text-blue-600 font-semibold hover:text-blue-700 hover:underline transition-all duration-300"
                  onClick={(e) => isLoading && e.preventDefault()}
                >
                  Sign in here
                </a>
              </p>
            </motion.div>
          </motion.form>

          {/* Benefits Footer */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-50 border-t border-gray-200 p-6"
          >
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { icon: AcademicCapIcon, text: "Easy Application" },
                { icon: CheckCircleIcon, text: "Fast Approval" },
                { icon: UserIcon, text: "24/7 Support" }
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                  <item.icon className="h-5 w-5 text-blue-600 mb-1" />
                  <span className="text-xs text-gray-600">{item.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}