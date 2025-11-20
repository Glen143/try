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
  const [showSendMessageModal, setShowSendMessageModal] = useState(false);
  const [messageForm, setMessageForm] = useState({ userId: '', title: '', message: '', type: 'general' });
  const [messageStatus, setMessageStatus] = useState('');
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [error, setError] = useState('');

  async function load(){
    setLoading(true);
    setError('');
    try {
      const [statsRes, allStudentsRes, announcementsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/students'),
        api.get('/announcements'), // Fetch announcements
      ]);
      
      // Assuming your Laravel API returns data directly or in a 'data' property
      setStats(statsRes.data);
      setAnnouncements(announcementsRes.data);
      setAllStudents(allStudentsRes.data);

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
      const response = await api.post(`/admin/approve/${id}`);
      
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
      const response = await api.delete(`/admin/reject/${id}`);
      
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

  async function handleSendMessage(e) {
    e.preventDefault();
    setMessageStatus('');
    setError('');
    
    try {
      const response = await api.post('/admin/notifications/send', messageForm);
      
      if (response.data) {
        setMessageStatus('Message sent successfully!');
        setMessageForm({ userId: '', title: '', message: '', type: 'general' });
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

  async function deleteAnnouncement(id) {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }
    try {
      await api.delete(`/admin/announcements/${id}`);
      // Refresh announcements list
      setAnnouncements(announcements.filter(ann => ann.id !== id));
    } catch (err) {
      console.error('Error deleting announcement:', err);
      setError('Failed to delete announcement.');
    }
  }


  // Logout function
  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex">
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
              <h1 className="text-xl font-bold text-gray-900">eScholar<span className="text-blue-600">Admin</span></h1>
              <p className="text-sm text-gray-600">Management Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: ChartBarIcon },
            { id: 'students', name: 'Students', icon: UsersIcon },
            { id: 'announcements', name: 'Announcements', icon: BellIcon },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Logout Button in Sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200">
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
                    { label: 'Pending Approval', value: stats.pending_students || 0, icon: ClockIcon, gradient: 'from-amber-500 to-amber-600' },
                    { label: 'Total Documents', value: stats.total_documents || 0, icon: DocumentTextIcon, gradient: 'from-purple-500 to-purple-600' },
                    { label: 'Pending Review', value: stats.pending_documents || 0, icon: ClockIcon, gradient: 'from-red-500 to-red-600' },
                    { label: 'Send Notification', value: '', icon: EnvelopeIcon, gradient: 'from-indigo-500 to-indigo-600', action: () => setShowSendMessageModal(true), isButton: true },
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
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={load} disabled={loading} className="p-2 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50">
                        <ArrowPathIcon className={`h-5 w-5 text-gray-700 ${loading ? 'animate-spin' : ''}`} />
                      </motion.button>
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
                                    <div className="mt-4 flex justify-end space-x-3">
                                      <button onClick={() => { window.location.href = `/admin/students/${student.id}`; }} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">View Full Profile</button>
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
        <LogoutModal show={showLogoutConfirm} onHide={() => setShowLogoutConfirm(false)} onConfirm={handleLogout} />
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
                  <select
                    id="userId"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={messageForm.userId}
                    onChange={(e) => setMessageForm({ ...messageForm, userId: e.target.value })}
                  >
                    <option value="">All Students (General Announcement)</option>
                    {allStudents.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.name} ({student.email})
                      </option>
                    ))}
                  </select>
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

function LogoutModal({ show, onHide, onConfirm }) {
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
                <button onClick={onHide} className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium">
                  Cancel
                </button>
                <button onClick={onConfirm} className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium">
                  Yes, Logout
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}