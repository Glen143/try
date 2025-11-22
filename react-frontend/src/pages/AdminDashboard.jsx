import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AcademicCapIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon,
  UsersIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { BellIcon, ChartBarIcon, TrashIcon } from '@heroicons/react/24/outline'; // Redundant, but keeping for clarity if separated later
import api from '../api/axios';
import SidebarBrand from '../components/admin/SidebarBrand';
import SidebarNav from '../components/admin/SidebarNav';
import SidebarLogout from '../components/admin/SidebarLogout';
import StudentProfileModal from '../components/admin/StudentProfileModal';
import RequirementsTab from '../components/admin/RequirementsTab';
import TopProgress from '../components/TopProgress';
import ApplicationViewModal from '../components/admin/ApplicationViewModal';

export default function AdminDashboard(){
  const [stats, setStats] = useState({
    total_students: 0,
    approved_students: 0,
    pending_students: 0,
    total_documents: 0,
    pending_documents: 0,
  });
  const [announcements, setAnnouncements] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [showSendMessageModal, setShowSendMessageModal] = useState(false);
  const [messageForm, setMessageForm] = useState({ userId: '', title: '', message: '', type: 'general' });
  const [messageStatus, setMessageStatus] = useState('');
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [topLoading, setTopLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState('');
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentProfile, setStudentProfile] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  async function load(){
    setLoading(true);
    setError('');
    try {
      // Verify current user is authenticated and is admin
      const meRes = await api.get('/api/v1/me').catch(err => {
        // If unauthenticated, redirect to login
        if (err.response && (err.response.status === 401 || err.response.status === 419)) {
          window.location.href = '/login';
        }
        throw err;
      });

      // proceed to fetch admin data
      const [statsRes, allStudentsRes, announcementsRes, applicantsRes] = await Promise.all([
        api.get('/api/v1/admin/stats'),
        api.get('/api/v1/admin/students'),
        api.get('/api/v1/admin/announcements'), // Fetch announcements (admin namespace)
        api.get('/api/v1/admin/applications'),
      ]);

      // set data
      setStats(statsRes.data || {});
      setAnnouncements(Array.isArray(announcementsRes.data) ? announcementsRes.data : (announcementsRes.data?.data || []));
      setAllStudents(Array.isArray(allStudentsRes.data) ? allStudentsRes.data : (allStudentsRes.data?.data || []));
      setApplicants(Array.isArray(applicantsRes.data) ? applicantsRes.data : (applicantsRes.data?.data || []));

    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please check your connection and try again.');
      
      // Set empty arrays on error
      setAnnouncements([]);
      setAllStudents([]);
    } finally {
      setLoading(false);
    }
  }

  async function approve(id){
    try {
      setLoading(true);
      // ensure CSRF cookie/header present before mutating request
      await api.get('/sanctum/csrf-cookie');
      const response = await api.post(`/api/v1/admin/approve/${id}`);
      
      if (response.data) {
        // Reload the data to get updated information
        await load();
      } else {
        throw new Error('Approval failed');
      }
    } catch (error) {
      console.error('Error approving student:', error);
      setError('Failed to approve student. Please try again.');
      // Reload to sync with server state
      await load();
    }
  }

  async function reject(id){
    try {
      setLoading(true);
      await api.get('/sanctum/csrf-cookie');
      const response = await api.delete(`/api/v1/admin/reject/${id}`);
      
      if (response.data) {
        // Reload the data to get updated information
        await load();
      } else {
        throw new Error('Rejection failed');
      }
    } catch (error) {
      console.error('Error rejecting student:', error);
      setError('Failed to reject student. Please try again.');
      // Reload to sync with server state
      await load();
    }
  }

  // Delete a student (admin) - confirmation then call reject endpoint
  async function deleteStudent(id) {
    if (!window.confirm('Are you sure you want to permanently delete this student? This action cannot be undone.')) {
      return;
    }
    setLoading(true);
    try {
      await api.get('/sanctum/csrf-cookie');
      await api.delete(`/api/v1/admin/reject/${id}`);
      await load();
    } catch (err) {
      console.error('Error deleting student:', err);
      setError('Failed to delete student. Please try again.');
      await load();
    }
  }

  // Approve/reject application records (admin)
  async function approveApplication(id) {
    try {
      await api.patch(`/api/v1/admin/applications/${id}`, { status: 'accepted' });
    } catch (e) { console.error(e); }
    await load();
  }

  async function rejectApplication(id) {
    try {
      await api.patch(`/api/v1/admin/applications/${id}`, { status: 'rejected' });
    } catch (e) { console.error(e); }
    await load();
  }

  function openApplicationView(app) {
    setSelectedApplication(app);
    setShowApplicationModal(true);
  }

  function closeApplicationView() {
    setSelectedApplication(null);
    setShowApplicationModal(false);
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    setMessageStatus('');
    setError('');
    
    try {
      // Prepare payload
      const payload = {
        user_id: messageForm.target === 'student' ? messageForm.userId : null,
        title: messageForm.title,
        message: messageForm.message,
        type: messageForm.type,
        target: messageForm.target,
      };
      const response = await api.post('/api/v1/admin/notifications/send', payload);
      if (response.data) {
        setMessageStatus('Message sent successfully!');
        setMessageForm({ userId: '', title: '', message: '', type: 'general', target: 'students' });
        setTimeout(() => {
          setShowSendMessageModal(false);
          setMessageStatus('');
        }, 2000);
      } else {
        throw new Error('Failed to send message');
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setMessageStatus('Failed to send message. Please try again.');
    }
  }

  // Open the send-message modal and optionally prefill fields
  function openSendModal({ userId = '', title = '', message = '', type = 'general' } = {}) {
    setMessageForm({ userId: userId ? String(userId) : '', title, message, type });
    setMessageStatus('');
    setError('');
    setShowSendMessageModal(true);
  }

  async function deleteAnnouncement(id) {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }
    try {
      await api.delete(`/api/v1/admin/announcements/${id}`);
      // Refresh announcements list
      setAnnouncements(announcements.filter(ann => ann.id !== id));
    } catch (err) {
      console.error('Error deleting announcement:', err);
      setError('Failed to delete announcement.');
    }
  }


  // Logout function
  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await api.post('/api/v1/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setLogoutLoading(false);
      // Redirect to login page (session/cookie-based)
      window.location.href = '/login';
    }
  };

  function getDocumentStatus(document) {
    if (!document) return { status: 'Not Submitted', icon: <ClockIcon className="h-5 w-5 text-gray-400" />, color: 'text-gray-400', bgColor: 'bg-gray-100' };
    if (document.status === 'approved') return { status: 'Approved', icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />, color: 'text-green-600', bgColor: 'bg-green-50' };
    if (document.status === 'rejected') return { status: 'Rejected', icon: <XCircleIcon className="h-5 w-5 text-red-600" />, color: 'text-red-600', bgColor: 'bg-red-50' };
    return { status: 'Pending Review', icon: <ClockIcon className="h-5 w-5 text-amber-600" />, color: 'text-amber-600', bgColor: 'bg-amber-50' };
  }

  const filteredStudents = allStudents.filter(student => {
    const matchesSearch = student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || student.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  useEffect(() => { 
    load(); 
  }, []);

  async function handleNavClick(tabId) {
    // show top progress while switching tabs and wait for load() to finish
    setTopLoading(true);
    setActiveTab(tabId);
    try {
      // Wait for data reload so progress ends after content is ready
      await load();
    } catch (e) {
      // load() handles errors and redirects; ignore here
    } finally {
      setTimeout(() => setTopLoading(false), 250);
    }
  }

  // Load and open a student's full profile in a modal
  async function openStudentProfile(id) {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      // Ensure CSRF cookie is present (sanctum) before protected request
      try { await api.get('/sanctum/csrf-cookie'); } catch (e) { /* ignore CSRF fetch errors */ }

      const res = await api.get(`/api/v1/admin/students/${id}`);
      // backend returns { student, documents_status, notifications }
      setStudentProfile(res.data);
      setShowStudentModal(true);
    } catch (err) {
      console.error('Error loading student profile:', err, err.response ? { status: err.response.status, data: err.response.data, headers: err.response.headers } : null);
      const status = err.response?.status;
      if (status === 401 || status === 419) {
        setError('Authentication error: please log in again (401/419).');
      } else if (status === 403) {
        setError('Permission denied: you need admin access to view this profile (403).');
      } else if (status === 404) {
        setError('Profile not found (404).');
      } else {
        setError('Failed to load student profile. See console for details.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex">
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: isSidebarOpen ? 0 : -300 }}
        className={`bg-white/80 backdrop-blur-md shadow-xl border-r border-gray-200 w-64 md:w-72 lg:w-80 fixed lg:relative z-30 h-screen transition-all duration-300 flex flex-col ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarBrand />
        <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} onNavClick={handleNavClick} pendingCount={applicants.filter(a => a.status === 'pending').length} />
        <div className="mt-auto">
          <SidebarLogout onLogoutClick={() => setShowLogoutConfirm(true)} />
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopProgress loading={topLoading} />
        {/* Header */} 
        <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg">
                <AcademicCapIcon className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600 mt-1">Manage scholarship applications and student data</p>
                {error && (
                  <div className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded-lg mt-2 inline-block">
                    ⚠️ {error}
                  </div>
                )}
              </div>
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <ChartBarIcon className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { label: 'Total Students', value: stats.total_students || 0, icon: UsersIcon, gradient: 'from-blue-500 to-blue-600' },
                    { label: 'Approved Students', value: stats.approved_students || 0, icon: CheckCircleIcon, gradient: 'from-green-500 to-green-600' },
                    { label: 'Pending Requirements', value: stats.pending_documents || 0, icon: ClockIcon, gradient: 'from-amber-500 to-amber-600' },
                    { label: 'Approved Requirements', value: stats.approved_documents || 0, icon: CheckCircleIcon, gradient: 'from-purple-500 to-purple-600' },
                    { label: 'Pending Applicants', value: stats.pending_applicants || 0, icon: ClockIcon, gradient: 'from-red-500 to-red-600' },
                    { label: 'Approved Applicants', value: stats.approved_applicants || 0, icon: CheckCircleIcon, gradient: 'from-indigo-500 to-indigo-600' },
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`bg-gradient-to-r ${stat.gradient} rounded-2xl shadow-lg overflow-hidden cursor-pointer transform hover:scale-105 transition-all duration-300`}
                      onClick={stat.action}
                    >
                      <div className="p-6 text-white">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">{stat.label}</p>
                            <p className="text-3xl font-bold mb-2">{stat.isButton ? 'Send Message' : stat.value}</p>
                            {stat.isButton && <div className="flex items-center space-x-1 text-blue-100"><span className="text-sm">Click to send notification</span></div>}
                          </div>
                          <div className="p-3 bg-white bg-opacity-20 rounded-2xl backdrop-blur-sm"><stat.icon className="h-8 w-8 text-white" /></div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Pending Applications */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Pending Applications</h2>
                        <p className="text-gray-600 text-sm mt-1">Review and take action on applications</p>
                      </div>
                      {/* Refresh button removed per request */}
                      <div className="text-2xl font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">{allStudents.filter(student => student.status === 'pending').length}</div>
                    </div>
                  </div>
                  <div className="p-6 max-h-96 overflow-y-auto">
                    {loading ? (
                      <div className="text-center py-12"><ArrowPathIcon className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" /><h3 className="text-lg font-medium text-gray-900 mb-2">Loading...</h3><p className="text-gray-600">Please wait while we load applications</p></div>
                    ) : allStudents.filter(student => student.status === 'pending').length === 0 ? (
                      <div className="text-center py-12"><CheckCircleIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3><p className="text-gray-600">No pending applications to review.</p></div>
                    ) : (
                      <div className="space-y-4">
                        {allStudents.filter(student => student.status === 'pending').map((user, index) => (
                          <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="p-4 bg-gradient-to-r from-amber-50 to-white rounded-xl border border-amber-200 hover:shadow-md transition-all">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">{user.name?.charAt(0).toUpperCase() || 'U'}</div>
                                <div>
                                  <h4 className="font-bold text-gray-900">{user.name || 'Unknown User'}</h4>
                                  <p className="text-gray-600 text-sm">{user.email || 'No email'}</p>
                                  <p className="text-gray-600 text-sm">{user.school || '-'}</p>
                                  <p className="text-amber-600 text-sm font-medium flex items-center space-x-1 mt-1"><ClockIcon className="h-4 w-4" /><span>Applied {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown date'}</span></p>

                  
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => approve(user.id)} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-xl shadow-md hover:bg-green-700 transition-colors flex items-center space-x-2 font-medium disabled:opacity-50"><CheckCircleIcon className="h-5 w-5" /><span>Approve</span></motion.button>
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => reject(user.id)} disabled={loading} className="px-4 py-2 bg-red-600 text-white rounded-xl shadow-md hover:bg-red-700 transition-colors flex items-center space-x-2 font-medium disabled:opacity-50"><XCircleIcon className="h-5 w-5" /><span>Reject</span></motion.button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* All Students */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">All Students</h2>
                        <p className="text-gray-600 text-sm mt-1">Manage student profiles and documents</p>
                      </div>
                      <div className="text-2xl font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">{allStudents.length}</div>
                    </div>
                    <div className="flex space-x-4">
                      <div className="flex-1 relative">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input type="text" placeholder="Search students..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                      </div>
                      <div className="relative">
                        <FunnelIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <select className="pl-10 pr-8 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                          <option value="all">All Status</option>
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 max-h-96 overflow-y-auto">
                    {loading ? (
                      <div className="text-center py-12"><ArrowPathIcon className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" /><h3 className="text-lg font-medium text-gray-900 mb-2">Loading students...</h3><p className="text-gray-600">Please wait while we load student data</p></div>
                    ) : filteredStudents.length === 0 ? (
                      <div className="text-center py-12"><UsersIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3><p className="text-gray-600">Try adjusting your search or filter</p></div>
                    ) : (
                      <div className="space-y-3">
                        {filteredStudents.map((student, index) => (
                          <motion.div key={student.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border border-gray-200 rounded-xl hover:shadow-md transition-all overflow-hidden">
                            <div className="p-4 cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setExpandedStudent(expandedStudent === student.id ? null : student.id)}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">{student.name?.charAt(0).toUpperCase() || 'S'}</div>
                                  <div>
                                    <h4 className="font-semibold text-gray-900">{student.name || 'Unknown Student'}</h4>
                                    <p className="text-gray-600 text-sm">{student.email || 'No email'}</p>
                                  </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${student.status === 'approved' ? 'bg-green-100 text-green-800' : student.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{student.status?.charAt(0).toUpperCase() + student.status?.slice(1) || 'Unknown'}</span>
                                {expandedStudent === student.id ? <ChevronUpIcon className="h-5 w-5 text-gray-400" /> : <ChevronDownIcon className="h-5 w-5 text-gray-400" />}
                              </div>
                            </div>
                            <AnimatePresence>
                              {expandedStudent === student.id && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="border-t border-gray-200 bg-gray-50">
                                  <div className="p-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                      <div><p className="text-gray-600">Application Date</p><p className="font-medium">{student.created_at ? new Date(student.created_at).toLocaleDateString() : 'Unknown'}</p></div>
                                      <div><p className="text-gray-600">Last Updated</p><p className="font-medium">{student.updated_at ? new Date(student.updated_at).toLocaleDateString() : 'Unknown'}</p></div>
                                    </div>
                                      <div className="mt-3 text-sm">
                                        <p className="text-gray-600">School</p>
                                        <p className="font-medium">{student.school || '-'}</p>
                                      </div>
                                    <div className="mt-4 flex justify-end space-x-3">
                                      <button onClick={() => openStudentProfile(student.id)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">View Full Profile</button>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === 'students' && (
            <StudentsTab
              students={allStudents}
              loading={loading}
              openStudentProfile={openStudentProfile}
              onDelete={deleteStudent}
            />
          )}

          {activeTab === 'applicants' && (
            <ApplicantsTab
              applicants={applicants}
              loading={loading}
              onApprove={approveApplication}
              onReject={rejectApplication}
              onView={openApplicationView}
            />
          )}

          {activeTab === 'requirements' && (
            <RequirementsTab openStudentProfile={openStudentProfile} />
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsTab
              announcements={announcements}
              loading={loading}
              deleteAnnouncement={deleteAnnouncement}
              setShowSendMessageModal={setShowSendMessageModal}
              showSendMessageModal={showSendMessageModal}
              handleSendMessage={handleSendMessage}
              messageForm={messageForm}
              setMessageForm={setMessageForm}
              allStudents={allStudents}
              messageStatus={messageStatus}
            />
          )}

        </main>
        {/* Logout Modal */}
        <LogoutModal show={showLogoutConfirm} onHide={() => setShowLogoutConfirm(false)} onConfirm={handleLogout} isProcessing={logoutLoading} />
        <StudentProfileModal show={showStudentModal} onHide={() => setShowStudentModal(false)} profile={studentProfile} onApprove={approve} onReject={reject} onRefresh={openStudentProfile} />
        <ApplicationViewModal show={showApplicationModal} onClose={closeApplicationView} application={selectedApplication} onApprove={approveApplication} onReject={rejectApplication} />
      </div>
    </div>
  );
}

function AnnouncementsTab({ announcements, loading, deleteAnnouncement, setShowSendMessageModal, showSendMessageModal, handleSendMessage, messageForm, setMessageForm, allStudents, messageStatus }) {
  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Manage Announcements</h2>
          <p className="text-gray-600 mt-1">Create, view, and delete announcements for students.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowSendMessageModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          Create Announcement
        </motion.button>
      </div></motion.div>

      {/* Send Message Modal */}
      <AnimatePresence>
        {showSendMessageModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Send Notification</h2>
                <button
                  onClick={() => setShowSendMessageModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <XCircleIcon className="h-6 w-6 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSendMessage} className="space-y-6">
                <div>
                  <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
                    Recipient
                  </label>
                    <RecipientSelect
                      allStudents={allStudents}
                      value={messageForm.userId}
                      onChange={(v) => setMessageForm({ ...messageForm, userId: v })}
                    />
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={messageForm.title}
                    onChange={(e) => setMessageForm({ ...messageForm, title: e.target.value })}
                    placeholder="Enter notification title"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={messageForm.message}
                    onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
                    placeholder="Enter your message here..."
                    required
                  ></textarea>
                </div>

                <div>
                  <label htmlFor="target" className="block text-sm font-medium text-gray-700 mb-2">
                    Target Audience
                  </label>
                  <select
                    id="target"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={messageForm.target || 'students'}
                    onChange={e => setMessageForm({ ...messageForm, target: e.target.value })}
                  >
                    <option value="landing">Landing Page</option>
                    <option value="students">All Students</option>
                    <option value="student">Specific Student</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Choose where this announcement will appear.</p>
                </div>

                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                    Notification Type
                  </label>
                  <select
                    id="type"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={messageForm.type}
                    onChange={(e) => setMessageForm({ ...messageForm, type: e.target.value })}
                  >
                    <option value="general">General Announcement</option>
                    <option value="alert">Important Alert</option>
                    <option value="deadline">Deadline Reminder</option>
                    <option value="document_feedback">Document Feedback</option>
                  </select>
                </div>

                {messageStatus && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl ${
                      messageStatus.includes('Failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}
                  >
                    {messageStatus}
                  </motion.div>
                )}

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSendMessageModal(false)}
                    className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium"
                  >
                    Send Notification
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        {loading ? (
          <div className="text-center py-12">
            <ArrowPathIcon className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading announcements...</h3>
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-12">
            <BellIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No announcements found</h3>
            <p className="text-gray-600">Create a new announcement to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((ann, index) => (
              <motion.div
                key={ann.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{ann.title}</h4>
                    <p className="text-gray-600 text-sm mt-1">{ann.content}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      Posted on: {new Date(ann.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ml-4">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => deleteAnnouncement(ann.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function RecipientSelect({ allStudents = [], value = '', onChange }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const ref = React.useRef(null);

  // Only show approved students
  const approvedStudents = React.useMemo(() => (allStudents || []).filter(s => s.status === 'approved'), [allStudents]);

  const selectedLabel = React.useMemo(() => {
    if (!value) return '';
    const s = approvedStudents.find(x => String(x.id) === String(value));
    return s ? `${s.name} (${s.email})` : '';
  }, [approvedStudents, value]);

  const filtered = React.useMemo(() => {
    const list = approvedStudents;
    if (!q) return list;
    const qq = q.toLowerCase();
    return list.filter(s => (s.name || '').toLowerCase().includes(qq) || (s.email || '').toLowerCase().includes(qq));
  }, [approvedStudents, q]);

  React.useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        placeholder="Search recipient or leave blank for All Students"
        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
        value={open ? q : (selectedLabel || '')}
        onFocus={() => { setOpen(true); setQ(''); }}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
      />

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto">
          <button
            type="button"
            className="w-full text-left px-4 py-2 hover:bg-gray-50"
            onClick={() => { onChange(''); setOpen(false); setQ(''); }}
          >
            <span className="text-sm font-medium">All Students (General Announcement)</span>
          </button>
          {filtered.map(s => (
            <button
              key={s.id}
              type="button"
              className="w-full text-left px-4 py-2 hover:bg-gray-50"
              onClick={() => { onChange(String(s.id)); setOpen(false); setQ(''); }}
            >
              <div className="text-sm font-medium">{s.name}</div>
              <div className="text-xs text-gray-500">{s.email}</div>
            </button>
          ))}
          {filtered.length === 0 && <div className="px-4 py-3 text-sm text-gray-500">No matching students</div>}
        </div>
      )}
    </div>
  );
}

function LogoutModal({ show, onHide, onConfirm, isProcessing = false }) {
  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <ArrowRightOnRectangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Logout</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to logout? Any unsaved changes will be lost.
              </p>
              <div className="flex justify-center space-x-4">
                <button disabled={isProcessing} onClick={onHide} className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium disabled:opacity-50">
                  Cancel
                </button>
                <button disabled={isProcessing} onClick={onConfirm} className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  {isProcessing ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  <span>{isProcessing ? 'Signing Out...' : 'Yes, Logout'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function StudentsTab({ students = [], loading, openStudentProfile, onDelete }) {
  const [q, setQ] = React.useState('');

  const approved = React.useMemo(() => {
    return (students || []).filter(s => s.is_approved || s.status === 'approved');
  }, [students]);

  const filtered = React.useMemo(() => {
    if (!q) return approved;
    const ql = q.toLowerCase();
    return approved.filter(s => (s.name || '').toLowerCase().includes(ql) || (s.email || '').toLowerCase().includes(ql));
  }, [approved, q]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Approved Students</h2>
          <p className="text-gray-600 text-sm mt-1">List of students whose accounts are approved.</p>
        </div>
        <div className="w-1/3">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><ArrowPathIcon className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" /><h3 className="text-lg font-medium text-gray-900 mb-2">Loading students...</h3></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
                    <tr className="text-left text-sm text-gray-600 border-b border-gray-200">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">School</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Applied</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-gray-500">No approved students found.</td></tr>
              ) : (
                filtered.map(student => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{student.name}</div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.email}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.school || '-'}</td>
                    <td className="py-3 px-4"><span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">Approved</span></td>
                    <td className="py-3 px-4 text-sm text-gray-600">{student.created_at ? new Date(student.created_at).toLocaleDateString() : '-'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <button onClick={() => openStudentProfile && openStudentProfile(student.id)} className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm">View</button>
                        <button onClick={() => onDelete && onDelete(student.id)} className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ApplicantsTab({ applicants = [], loading, onApprove, onReject, onView }) {
  const [showAllModal, setShowAllModal] = React.useState(false);
  const [q, setQ] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('all');

  const filteredApplicants = React.useMemo(() => {
    const list = applicants || [];
    const qq = (q || '').toLowerCase();
    return list.filter(a => {
      const matchesQ = !qq || (a.name || '').toLowerCase().includes(qq) || (a.email || '').toLowerCase().includes(qq) || (a.contact_number || '').toLowerCase().includes(qq);
      const matchesStatus = filterStatus === 'all' ? true : (a.status === filterStatus);
      return matchesQ && matchesStatus;
    });
  }, [applicants, q, filterStatus]);

  const pendingApplicants = React.useMemo(() => {
    return (applicants || []).filter(a => a.status === 'pending');
  }, [applicants]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Applicants</h2>
          <p className="text-gray-600 text-sm mt-1">Students who applied for scholarship - approve or reject applications</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-2xl font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">{pendingApplicants.length}</div>
          <button onClick={() => setShowAllModal(true)} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm">View Applicants</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><ArrowPathIcon className="h-16 w-16 text-gray-300 mx-auto mb-4 animate-spin" /><h3 className="text-lg font-medium text-gray-900 mb-2">Loading applicants...</h3></div>
      ) : applicants.length === 0 ? (
        <div className="text-center py-12"><UsersIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">No applicants yet</h3><p className="text-gray-600">No one has applied through the landing page yet.</p></div>
      ) : pendingApplicants.length === 0 ? (
        <div className="text-center py-12"><UsersIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">No pending applicants</h3><p className="text-gray-600">There are no applicants waiting for review.</p></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="text-left text-sm text-gray-600 border-b border-gray-200">
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Contact Number</th>
                <th className="py-3 px-4">Application</th>
                <th className="py-3 px-4">Applied</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingApplicants.map(a => (
                <tr key={a.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">{a.name}</div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{a.email}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{a.contact_number || a.phone || '-'}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{(a.application_text || a.application || a.reason || a.why || a.why_apply) ? String(a.application_text || a.application || a.reason || a.why || a.why_apply).slice(0,120) + (String(a.application_text || a.application || a.reason || a.why || a.why_apply).length > 120 ? '…' : '') : '-'}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <button onClick={() => onView && onView(a)} className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm">View</button>
                      <button onClick={() => onApprove && onApprove(a.id)} className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm">Approve</button>
                      <button onClick={() => onReject && onReject(a.id)} className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm">Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: View / Search / Filter All Applicants (approved/rejected) */}
      <AnimatePresence>
        {showAllModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">All Applicants</h3>
                <div className="flex items-center space-x-2">
                  <input type="text" placeholder="Search name, email, or phone..." value={q} onChange={e => setQ(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg" />
                  <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg">
                    <option value="all">All</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button onClick={() => { setQ(''); setFilterStatus('all'); }} className="px-3 py-2 bg-gray-100 rounded-lg">Reset</button>
                  <button onClick={() => setShowAllModal(false)} className="px-3 py-2 bg-red-600 text-white rounded-lg">Close</button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="text-left text-sm text-gray-600 border-b border-gray-200">
                      <th className="py-3 px-4">Full Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Applied</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplicants.map(a => (
                      <tr key={a.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{a.name}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{a.email}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{a.contact_number || '-'}</td>
                        <td className="py-3 px-4 text-sm">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${a.status === 'accepted' ? 'bg-green-50 text-green-700' : a.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>{a.status}</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}</td>
                      </tr>
                    ))}
                    {filteredApplicants.length === 0 && (
                      <tr><td colSpan={5} className="py-8 text-center text-gray-500">No applicants match your filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


