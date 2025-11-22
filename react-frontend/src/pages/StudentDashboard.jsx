import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AcademicCapIcon,
  DocumentTextIcon,
  BellIcon,
  InboxIcon,
  UserCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  CalendarIcon,
  BookOpenIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  CloudArrowUpIcon,
  ArrowRightOnRectangleIcon // Added logout icon
} from '@heroicons/react/24/outline';
import api, { getCsrfToken } from '../api/axios';
import StudentSidebar from '../components/student/StudentSidebar';
import TopProgress from '../components/TopProgress';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [profile, setProfile] = useState({});
  const [requirements, setRequirements] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [lastRefreshed, setLastRefreshed] = useState(Date.now());
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false); // Added logout state
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [topLoading, setTopLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function handleNavClick(tabId) {
    setTopLoading(true);
    setActiveTab(tabId);
    // Wait for dashboard data to load so the progress bar only finishes
    // after the UI has the required data. Do not block rendering of sidebar.
    try {
      await loadDashboardData();
    } catch (e) {
      // ignore errors here, loadDashboardData handles redirection
    } finally {
      // small delay to make the progress completion feel smooth
      setTimeout(() => setTopLoading(false), 250);
    }
  }

  // Global polling for dashboard updates (every 10 seconds)
  useEffect(() => {
    const pollId = setInterval(() => {
      loadDashboardData();
    }, 10000);
    return () => clearInterval(pollId);
  }, []);

  const loadDashboardData = async () => {
    try {
      // Ensure CSRF cookie/session are available (sanctum)
      try { await getCsrfToken(); } catch (e) { /* ignore, API may still return 401 which we handle */ }

      const res = await api.get('/api/v1/student/dashboard');
      const data = res.data || {};

      // Map backend response structure to local state
      setProfile(data.user || {});
      // Requirements from backend, attach submitted document info
      const reqs = (data.requirements || []).map(r => {
        const submitted = (data.documents || []).find(d => d.requirement_id === r.id) || null;
        return {
          id: r.id,
          name: r.name,
          description: r.description,
          is_required: r.is_required,
          submitted_requirements: submitted ? [{
            id: submitted.id,
            status: submitted.status,
            submitted_at: submitted.uploaded_at || submitted.created_at || submitted.updated_at,
            admin_notes: submitted.admin_notes || null
          }] : []
        };
      });

      setRequirements(reqs);
      setAnnouncements(data.notifications || []);

      // Stats: compute basic numbers
      const submitted_requirements = (data.documents || []).length;
      const approved_requirements = (data.documents || []).filter(d => d.status === 'approved').length;
      const pending_requirements = (data.documents || []).filter(d => d.status === 'pending').length;
      const unread_messages = (data.notifications || []).filter(n => !n.read_at && (n.user_id === data.user?.id || n.user_id === null)).length;

      setStats({ submitted_requirements, approved_requirements, pending_requirements, unread_messages });
      setLastRefreshed(Date.now());

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // If unauthenticated, redirect to login
      const status = error.response?.status;
      if (status === 401 || status === 419) {
        window.location.href = '/login';
      }
    }
  };

  // Logout function
  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      // Clear any remaining local data and redirect
      localStorage.removeItem('userRole');
      setLogoutLoading(false);
      // Redirect to login page
      window.location.href = '/login';
    }
  };

  const handleFileUpload = async (requirementId, file) => {
    if (!file) return;
    
    try {
      // Ensure CSRF cookie is present
      await getCsrfToken();

      const formData = new FormData();
      formData.append('requirement_id', requirementId);
      formData.append('document', file);

      const res = await api.post('/api/v1/student/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // On success, reload dashboard data to reflect new submission
      await loadDashboardData();
      // brief feedback to user
      try { window.alert('Document uploaded successfully.'); } catch (e) { /* ignore */ }
      return res.data;

    } catch (error) {
      console.error('Error uploading file:', error);
      try { window.alert('Failed to upload document. Please try again.'); } catch (e) { /* ignore */ }
    }
  };

  const markMessageAsRead = async (messageId) => {
    setMessages(messages.map(msg => 
      msg.id === messageId ? { ...msg, is_read: true } : msg
    ));
    setStats(prev => ({ ...prev, unread_messages: Math.max(0, prev.unread_messages - 1) }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex">
      {/* Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: isSidebarOpen ? 0 : -300 }}
        className={`bg-white/80 backdrop-blur-md shadow-xl border-r border-gray-200 w-80 fixed lg:relative z-30 h-screen transition-all duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
              <AcademicCapIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">eScholar<span className="text-blue-600">Bansud</span></h1>
              <p className="text-sm text-gray-600">Student Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation (moved to component) */}
        <StudentSidebar activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} onNavClick={handleNavClick} />

        {/* User Profile Card and Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200 space-y-4">
          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              {profile.name?.charAt(0) || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{profile.name}</p>
              <p className="text-xs text-gray-500 truncate">Student</p>
            </div>
          </div>

          {/* Logout Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 border border-transparent hover:border-red-200"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            <span className="font-medium">Logout</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopProgress loading={topLoading} />
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ChartBarIcon className="h-5 w-5 text-gray-600" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900 capitalize">
                  {activeTab === 'dashboard' ? 'Student Dashboard' : 
                   activeTab === 'requirements' ? 'Requirements' : activeTab === 'monitor' ? 'Application Status' : activeTab}
                </h1>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors">
                <BellIcon className="h-6 w-6" />
                {stats.unread_messages > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                    {stats.unread_messages}
                  </span>
                )}
              </button>

              {/* User Menu with Logout */}
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{profile.name}</p>
                  <p className="text-xs text-gray-500">School: {profile.school}</p>
                </div>
                <div className="relative group">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm cursor-pointer">
                    {profile.name?.charAt(0) || 'S'}
                  </div>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-40">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{profile.name}</p>
                      <p className="text-xs text-gray-500 truncate">{profile.email}</p>
                    </div>
                    <button
                      onClick={() => handleNavClick('profile')}
                      className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <UserCircleIcon className="h-4 w-4" />
                      <span>My Profile</span>
                    </button>
                    <button
                      onClick={() => setShowLogoutConfirm(true)}
                      className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <ArrowRightOnRectangleIcon className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          {activeTab === 'dashboard' && (
            <DashboardTab 
              stats={stats} 
              announcements={announcements} 
              requirements={requirements}
            />
          )}
          {activeTab === 'requirements' && (
            <RequirementsTab 
              requirements={requirements} 
              onFileUpload={handleFileUpload} 
            />
          )}
          {activeTab === 'announcements' && (
            <AnnouncementsTab announcements={announcements} />
          )}
          {activeTab === 'monitor' && (
            <MonitorTab 
              requirements={requirements} 
              stats={stats} 
              onRefresh={loadDashboardData}
              lastRefreshed={lastRefreshed}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileTab profile={profile} onUpdate={loadDashboardData} />
          )}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <ArrowRightOnRectangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Logout</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to logout? You'll need to log back in to access your dashboard.
              </p>
              
              <div className="flex justify-center space-x-4">
                <button
                  disabled={logoutLoading}
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={logoutLoading}
                  onClick={handleLogout}
                  className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {logoutLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  <span>{logoutLoading ? 'Signing Out...' : 'Yes, Logout'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// Dashboard Tab Component
function DashboardTab({ stats, announcements, requirements }) {
  const completedRequirements = requirements.filter(req => 
    req.submitted_requirements?.[0]?.status === 'approved'
  ).length;

  const totalRequirements = requirements.length;

  const statsCards = [
    {
      label: 'Requirements',
      value: `${completedRequirements}/${totalRequirements}`,
      icon: DocumentTextIcon,
      color: 'blue'
    },
    { 
      label: 'Application', 
      value: 'In Progress', 
      icon: ClockIcon, 
      color: 'yellow'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome back! 👋</h2>
            <p className="text-blue-100">Submit your requirements to complete your scholarship application.</p>
          </div>
          <div className="mt-4 lg:mt-0" />
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Progress</h3>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Documents Submitted</span>
              <span>{completedRequirements}/{totalRequirements}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(completedRequirements / totalRequirements) * 100}%` }}
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
              />
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{completedRequirements}/{totalRequirements}</div>
            <div className="text-xs text-gray-500">Completed</div>
          </div>
        </div>
      </div>

      {/* Stats Grid (larger cards for Requirements & Application) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {statsCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all min-h-[180px]"
          >
            <div className="flex items-center justify-between h-full">
              <div className="flex items-center space-x-4">
                <div className={`w-14 h-14 bg-${stat.color}-100 rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className={`h-7 w-7 text-${stat.color}-600`} />
                </div>
                <div>
                  <div className="text-lg font-semibold text-gray-900">{stat.label}</div>
                  <div className="text-sm text-gray-500">Status</div>
                </div>
              </div>

              <div className="text-3xl font-extrabold text-gray-900">{stat.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Announcements */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Important Announcements</h3>
            <BellIcon className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {announcements.slice(0, 2).map((announcement) => (
              <div key={announcement.id} className="border-l-4 border-blue-500 pl-4 py-2">
                <h4 className="font-semibold text-gray-900 text-sm">{announcement.title}</h4>
                <p className="text-gray-600 text-xs mt-1 line-clamp-2">{announcement.content}</p>
                {announcement.deadline && (
                  <div className="flex items-center space-x-1 mt-2">
                    <CalendarIcon className="h-3 w-3 text-red-500" />
                    <span className="text-xs text-red-600">
                      Deadline: {new Date(announcement.deadline).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            <ArrowRightIcon className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
              <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { handleNavClick('requirements'); window.location.hash = 'requirements'; }}
              className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:shadow-2xl transition-all"
            >
              <div className="flex items-center space-x-4">
                <CloudArrowUpIcon className="h-6 w-6 text-white" />
                <div className="text-left">
                  <div className="font-semibold">Upload Requirements</div>
                  <div className="text-xs opacity-80">Submit your documents (PDF, JPG, PNG)</div>
                </div>
              </div>
              <ArrowRightIcon className="h-5 w-5 text-white" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { handleNavClick('requirements'); window.location.hash = 'requirements'; }}
              className="w-full flex items-center justify-between p-5 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-all"
            >
              <div className="flex items-center space-x-4">
                <DocumentTextIcon className="h-6 w-6 text-green-600" />
                <div className="text-left">
                  <div className="font-semibold text-gray-900">View Requirements</div>
                  <div className="text-xs text-gray-500">See what you still need to submit</div>
                </div>
              </div>
              <ArrowRightIcon className="h-5 w-5 text-gray-400" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Requirements Tab Component - Simplified for COE and COG only
function RequirementsTab({ requirements, onFileUpload }) {
  const fileInputsRef = React.useRef({});
  const [showUploadModal, setShowUploadModal] = React.useState(false);
  const [modalReqId, setModalReqId] = React.useState(null);
  const [modalFile, setModalFile] = React.useState(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const handleModalSubmit = async (e) => {
    e?.preventDefault?.();
    // If no requirement selected (we removed the selector), default to the first requirement
    let reqId = modalReqId;
    if (!reqId) reqId = requirements?.[0]?.id || null;
    if (!reqId || !modalFile) return;
    setIsUploading(true);
    try {
      await onFileUpload(reqId, modalFile);
      setModalFile(null);
      setShowUploadModal(false);
    } catch (err) {
      console.error('Modal upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const modalReqName = React.useMemo(() => {
    const r = (requirements || []).find(r => r.id === modalReqId) || requirements?.[0] || null;
    return r ? r.name : 'Requirement';
  }, [modalReqId, requirements]);
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-50 border-green-200';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return CheckCircleIcon;
      case 'rejected': return ExclamationTriangleIcon;
      case 'pending': return ClockIcon;
      default: return DocumentTextIcon;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Submit Your Documents</h2>
        <p className="text-gray-600 mt-2">Upload your requirements (COE, COG, or other required documents)</p>
      </div>

      {/* Submissions table (larger) */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 w-full mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Your Submissions</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => { setModalReqId(requirements?.[0]?.id || null); setShowUploadModal(true); }}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:shadow-md"
            >
              Upload Requirement
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-base">
            <thead>
              <tr className="text-left text-sm text-gray-600 border-b border-gray-200">
                <th className="py-3 px-4">Requirement</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted At</th>
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {(requirements || []).map((req) => {
                const sub = req.submitted_requirements?.[0] || null;
                return (
                  <tr key={req.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 align-top">
                      <div className="font-medium text-gray-900 text-lg">{req.name}</div>
                      <div className="text-sm text-gray-500">{req.description}</div>
                    </td>
                    <td className="py-4 px-4 align-top">
                      {sub ? (
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${sub.status === 'approved' ? 'bg-green-50 text-green-700' : sub.status === 'pending' ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'}`}>
                          {sub.status}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">Not submitted</span>
                      )}
                    </td>
                    <td className="py-4 px-4 align-top text-sm text-gray-600">{sub?.submitted_at ? new Date(sub.submitted_at).toLocaleString() : '-'}</td>
                    <td className="py-4 px-4 align-top text-sm text-gray-600">{sub?.file_name || sub?.file_path || '-'}</td>
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-center space-x-3">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          ref={el => { fileInputsRef.current[req.id] = el }}
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFileUpload(req.id, f); }}
                        />
                        <button
                          onClick={() => { const el = fileInputsRef.current[req.id]; if (el) el.click(); }}
                          className="px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm hover:shadow-md"
                        >
                          {sub ? 'Replace / Submit' : 'Submit Requirement'}
                        </button>
                        {sub && sub.file_path && (
                          <a href={sub.file_path} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">View</a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowUploadModal(false)} />
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg z-50"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Requirement</h3>
            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Uploading For</label>
                <select
                  value={modalReqId || ''}
                  onChange={(e) => setModalReqId(e.target.value ? Number(e.target.value) : null)}
                  className="mt-1 w-full rounded-md border p-3 bg-white"
                >
                  <option value="">Select requirement</option>
                  {(requirements || []).map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Choose File</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setModalFile(e.target.files?.[0] || null)}
                  className="w-full"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowUploadModal(false)} className="px-4 py-2 bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={isUploading || !modalReqId || !modalFile} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Submission Guidelines */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-blue-50 border border-blue-200 rounded-2xl p-6"
      >
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Submission Guidelines</h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>• Ensure documents are clear and readable</li>
          <li>• COE must be for the current semester</li>
          <li>• COG must include all subjects from previous semester</li>
          <li>• Files should be in PDF, JPG, or PNG format</li>
          <li>• Maximum file size: 10MB per document</li>
        </ul>
      </motion.div>
    </motion.div>
  );
}

// Announcements Tab Component
function AnnouncementsTab({ announcements }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Announcements</h2>
        <p className="text-gray-600 mt-1">Stay updated with scholarship news and deadlines</p>
      </div>

      <div className="grid gap-6 max-w-4xl mx-auto">
        {announcements.map((announcement, index) => (
          <motion.div
            key={announcement.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -2 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{announcement.title}</h3>
                <p className="text-gray-600 leading-relaxed">{announcement.content}</p>
              </div>
              <div className="ml-4 flex-shrink-0">
                <span className="text-sm text-gray-500">
                  {new Date(announcement.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            {announcement.deadline && (
              <div className="flex items-center space-x-2 p-3 bg-red-50 rounded-lg border border-red-200">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">Important Deadline</p>
                  <p className="text-xs text-red-600">
                    Submit before: {new Date(announcement.deadline).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Profile Tab Component
function ProfileTab({ profile, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Add update profile logic here
    console.log('Updating profile:', form);
    setIsEditing(false);
    onUpdate();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
          <p className="text-gray-600 mt-1">Manage your personal information</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsEditing(!isEditing)}
          className="mt-4 lg:mt-0 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          {isEditing ? 'Cancel Editing' : 'Edit Profile'}
        </motion.button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        {!isEditing ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { label: 'Full Name', value: profile.name },
              { label: 'Email Address', value: profile.email },
              { label: 'School', value: profile.school },
              { label: 'Phone Number', value: profile.phone },
              { label: 'Address', value: profile.address },
              { label: 'Account Status', value: profile.is_approved ? 'Approved' : 'Pending Approval' }
            ].map((field, index) => (
              <div key={index} className="border-b border-gray-100 pb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                </label>
                <p className="text-gray-900">{field.value || 'Not provided'}</p>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            {[
              { name: 'name', label: 'Full Name', type: 'text' },
              { name: 'email', label: 'Email Address', type: 'email' },
              { name: 'school', label: 'School', type: 'text' },
              { name: 'phone', label: 'Phone Number', type: 'tel' },
              { name: 'address', label: 'Address', type: 'text' },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={form[field.name] || ''}
                  onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required={!field.disabled}
                  disabled={field.disabled}
                />
              </div>
            ))}
            <div className="md:col-span-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Update Profile
              </motion.button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
}

// Monitor Tab Component - shows real-time application status and polls for updates
function MonitorTab({ requirements = [], stats = {}, onRefresh, lastRefreshed }) {

  const computeOverallStatus = () => {
    if (!requirements || requirements.length === 0) return { label: 'Not Started', color: 'gray' };
    const approved = requirements.filter(r => r.submitted_requirements?.[0]?.status === 'approved').length;
    const pending = requirements.filter(r => r.submitted_requirements?.[0]?.status === 'pending').length;
    const rejected = requirements.filter(r => r.submitted_requirements?.[0]?.status === 'rejected').length;

    if (approved === requirements.length) return { label: 'Approved', color: 'green' };
    if (rejected > 0) return { label: 'Action Required', color: 'red' };
    if (pending > 0 || approved > 0) return { label: 'In Review', color: 'yellow' };
    return { label: 'Not Started', color: 'gray' };
  };

  const overall = computeOverallStatus();

  const statusBadge = (label, color) => {
    const bg = color === 'green' ? 'bg-green-50 text-green-700' : color === 'red' ? 'bg-red-50 text-red-700' : color === 'yellow' ? 'bg-yellow-50 text-yellow-700' : 'bg-gray-50 text-gray-700';
    return <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${bg}`}>{label}</span>;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Monitor Your Application</h3>
          <p className="text-sm text-gray-600 mt-1">Real-time updates on your requirements and application status.</p>
        </div>
        <div className="text-right">
          <div className="mb-2">Overall Status</div>
          <div className="flex items-center gap-3">
                {statusBadge(overall.label, overall.color)}
                <div className="text-xs text-gray-500">Last checked: {new Date(lastRefreshed).toLocaleTimeString()}</div>
              </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h4 className="text-lg font-semibold mb-4">Requirement Status</h4>
        <div className="space-y-3">
          {requirements.map((r) => {
            const sub = r.submitted_requirements?.[0] || null;
            const status = sub?.status || 'not_submitted';
            const label = status === 'approved' ? 'Approved' : status === 'pending' ? 'Pending' : status === 'rejected' ? 'Rejected' : 'Not submitted';
            const color = status === 'approved' ? 'green' : status === 'pending' ? 'yellow' : status === 'rejected' ? 'red' : 'gray';
            return (
              <div key={r.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-100">
                <div>
                  <div className="font-medium text-gray-900">{r.name}</div>
                  <div className="text-sm text-gray-500">{r.description}</div>
                  {sub?.admin_notes && <div className="text-xs text-gray-500 mt-1">Admin Notes: {sub.admin_notes}</div>}
                </div>
                <div className="text-right">
                  <div className="mb-2">{statusBadge(label, color)}</div>
                  {sub?.submitted_at && <div className="text-xs text-gray-500">Submitted: {new Date(sub.submitted_at).toLocaleString()}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}