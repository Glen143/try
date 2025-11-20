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
import api from '../api/axios';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [profile, setProfile] = useState({});
  const [requirements, setRequirements] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false); // Added logout state

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Simulated data - replace with actual API calls
      const mockStats = {
        submitted_requirements: 1,
        approved_requirements: 1,
        pending_requirements: 0,
        unread_messages: 1
      };

      const mockProfile = {
        name: "Maria Santos",
        email: "maria.santos@student.edu",
        student_id: "2023-00123",
        phone: "+63 912 345 6789",
        address: "Bansud, Oriental Mindoro",
        is_approved: true
      };

      // Only COE and COG requirements
      const mockRequirements = [
        {
          id: 1,
          name: "Certificate of Enrollment (COE)",
          description: "Current semester enrollment certificate from registrar",
          is_required: true,
          submitted_requirements: [
            {
              id: 1,
              status: "approved",
              submitted_at: "2024-01-15",
              admin_notes: "Document verified and approved"
            }
          ]
        },
        {
          id: 2,
          name: "Certificate of Grades (COG)",
          description: "Official transcript of grades from previous semester",
          is_required: true,
          submitted_requirements: []
        }
      ];

      const mockAnnouncements = [
        {
          id: 1,
          title: "COE & COG Submission Deadline",
          content: "Deadline for submitting Certificate of Enrollment and Certificate of Grades is February 15, 2024.",
          deadline: "2024-02-15",
          created_at: "2024-01-10"
        },
        {
          id: 2,
          title: "Scholarship Renewal",
          content: "Submit your COE and COG to renew your scholarship for next semester.",
          deadline: null,
          created_at: "2024-01-08"
        }
      ];

      const mockMessages = [
        {
          id: 1,
          from_user: { name: "Scholarship Office" },
          message: "Your COE has been approved. Please submit your COG to complete your application.",
          is_read: false,
          created_at: "2024-01-16"
        }
      ];

      setStats(mockStats);
      setProfile(mockProfile);
      setRequirements(mockRequirements);
      setAnnouncements(mockAnnouncements);
      setMessages(mockMessages);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  // Logout function
  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      // Clear any remaining local data and redirect
      localStorage.removeItem('userRole');
      // Redirect to login page
      window.location.href = '/login';
    }
  };

  const handleFileUpload = async (requirementId, file) => {
    if (!file) return;
    
    try {
      const formData = new FormData();
      formData.append('requirement_id', requirementId);
      formData.append('file', file);

      // Simulate API call - replace with actual API
      console.log('Uploading file for requirement:', requirementId, file.name);
      
      // Update local state to reflect upload
      setRequirements(prev => prev.map(req => {
        if (req.id === requirementId) {
          return {
            ...req,
            submitted_requirements: [{
              id: Date.now(),
              status: "pending",
              submitted_at: new Date().toISOString(),
              admin_notes: null
            }]
          };
        }
        return req;
      }));

      // Update stats
      setStats(prev => ({
        ...prev,
        submitted_requirements: prev.submitted_requirements + 1,
        pending_requirements: prev.pending_requirements + 1
      }));

    } catch (error) {
      console.error('Error uploading file:', error);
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

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: ChartBarIcon },
            { id: 'requirements', name: 'COE & COG', icon: DocumentTextIcon },
            { id: 'announcements', name: 'Announcements', icon: BellIcon },
            { id: 'messages', name: 'Messages', icon: InboxIcon },
            { id: 'profile', name: 'Profile', icon: UserCircleIcon },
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
              {item.id === 'messages' && stats.unread_messages > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {stats.unread_messages}
                </span>
              )}
            </button>
          ))}
        </nav>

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
                 activeTab === 'requirements' ? 'COE & COG Submission' : activeTab}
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
                  <p className="text-xs text-gray-500">Student ID: {profile.student_id}</p>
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
                      onClick={() => setActiveTab('profile')}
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
          {activeTab === 'messages' && (
            <MessagesTab 
              messages={messages} 
              onMarkAsRead={markMessageAsRead} 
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
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-medium"
                >
                  Yes, Logout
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
            <p className="text-blue-100">Submit your COE and COG to complete your scholarship application.</p>
          </div>
          <div className="mt-4 lg:mt-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.hash = 'requirements'}
              className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
            >
              <span>Submit Documents</span>
              <ArrowRightIcon className="h-4 w-4" />
            </motion.button>
          </div>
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { 
            label: 'COE Status', 
            value: 'Approved', 
            icon: CheckCircleIcon, 
            color: 'green',
            requirement: 'coe'
          },
          { 
            label: 'COG Status', 
            value: 'Not Submitted', 
            icon: DocumentTextIcon, 
            color: 'gray',
            requirement: 'cog'
          },
          { 
            label: 'Application', 
            value: 'In Progress', 
            icon: ClockIcon, 
            color: 'yellow'
          }
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-${stat.color}-100 rounded-xl flex items-center justify-center`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
              </div>
              <span className={`text-xs font-medium text-${stat.color}-600 bg-${stat.color}-50 px-2 py-1 rounded-full`}>
                {stat.value}
              </span>
            </div>
            <div className="text-lg font-bold text-gray-900 mb-1">{stat.label}</div>
            <div className="text-sm text-gray-600">Status: {stat.value}</div>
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
              onClick={() => window.location.hash = 'requirements'}
              className="w-full flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <CloudArrowUpIcon className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-700">Upload COE/COG</span>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-blue-600" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <DocumentTextIcon className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-700">View Requirements</span>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-green-600" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Requirements Tab Component - Simplified for COE and COG only
function RequirementsTab({ requirements, onFileUpload }) {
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
        <p className="text-gray-600 mt-2">Upload your Certificate of Enrollment (COE) and Certificate of Grades (COG)</p>
      </div>

      <div className="grid gap-6 max-w-4xl mx-auto">
        {requirements.map((req, index) => {
          const submittedReq = req.submitted_requirements?.[0];
          const StatusIcon = getStatusIcon(submittedReq?.status);
          const isCOE = req.name.includes('COE');
          
          return (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 ${isCOE ? 'bg-blue-100' : 'bg-purple-100'} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <DocumentTextIcon className={`h-6 w-6 ${isCOE ? 'text-blue-600' : 'text-purple-600'}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">{req.name}</h3>
                      <p className="text-gray-600 mt-1">{req.description}</p>
                      {submittedReq?.admin_notes && (
                        <p className="text-sm text-gray-500 mt-2">
                          <strong>Admin Notes:</strong> {submittedReq.admin_notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                {submittedReq && (
                  <div className="mt-4 lg:mt-0 lg:ml-4">
                    <span className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border ${getStatusColor(submittedReq.status)}`}>
                      <StatusIcon className="h-4 w-4" />
                      <span className="font-medium capitalize">{submittedReq.status}</span>
                    </span>
                    {submittedReq.submitted_at && (
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Submitted: {new Date(submittedReq.submitted_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload {req.name}
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => onFileUpload(req.id, e.target.files[0])}
                    className="flex-1 text-sm text-gray-500 file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                  />
                  {submittedReq ? (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => document.querySelector(`input[type="file"]`).click()}
                      className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-colors text-sm font-medium"
                    >
                      Replace File
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => document.querySelector(`input[type="file"]`).click()}
                      className="px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all text-sm font-medium flex items-center space-x-2"
                    >
                      <CloudArrowUpIcon className="h-4 w-4" />
                      <span>Upload Now</span>
                    </motion.button>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Accepted formats: PDF, JPG, PNG (Max: 10MB)
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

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

// Messages Tab Component
function MessagesTab({ messages, onMarkAsRead }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Messages</h2>
        <p className="text-gray-600 mt-1">Communications from scholarship administrators</p>
      </div>

      <div className="grid gap-4 max-w-4xl mx-auto">
        {messages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ x: 4 }}
            className={`bg-white rounded-2xl shadow-lg border p-6 transition-all ${
              !message.is_read ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {message.from_user.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{message.from_user.name}</h4>
                  <p className="text-sm text-gray-500">
                    {new Date(message.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {!message.is_read && (
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">New</span>
                )}
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">{message.message}</p>
            
            {!message.is_read && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onMarkAsRead(message.id)}
                className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors flex items-center space-x-1"
              >
                <CheckCircleIcon className="h-4 w-4" />
                <span>Mark as read</span>
              </motion.button>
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
              { label: 'Student ID', value: profile.student_id },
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
              { name: 'student_id', label: 'Student ID', type: 'text', disabled: true },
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