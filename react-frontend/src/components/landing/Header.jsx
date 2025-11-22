import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AcademicCapIcon, ArrowRightIcon, BellIcon } from '@heroicons/react/24/outline';
import AnnouncementModal from './AnnouncementModal';
// ...existing code...
import api from '../../api/axios';

export default function Header({ activeTab, setActiveTab }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [hasLandingAnnouncement, setHasLandingAnnouncement] = useState(false);

  useEffect(() => {
    // Fetch landing page announcements to check if any exist
    api.get('/api/v1/admin/announcements')
      .then(res => {
        const found = (res.data || []).some(ann => (ann.target || ann.audience) === 'landing');
        // Only show alert if not already read in this session
        if (found && !sessionStorage.getItem('landingAnnouncementRead')) {
          setHasLandingAnnouncement(true);
        } else {
          setHasLandingAnnouncement(false);
        }
      })
      .catch(() => setHasLandingAnnouncement(false));
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tabs = ["Home", "Features", "Process", "Testimonials", "Contact"];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
      }`}
    >
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
            <AcademicCapIcon className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">
            eScholar<span className="text-blue-600">Bansud</span>
          </h1>
        </motion.div>

        <div className="hidden lg:flex gap-8 text-sm font-medium">
          {tabs.map((tab) => (
            <motion.button
              key={tab}
              whileHover={{ y: -2 }}
              className={`relative transition-all ${
                activeTab === tab.toLowerCase() ? 'text-blue-600 font-semibold' : 'text-gray-600 hover:text-blue-500'
              }`}
              onClick={() => setActiveTab(tab.toLowerCase())}
            >
              {tab}
              {activeTab === tab.toLowerCase() && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -bottom-2 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                />
              )}
            </motion.button>
          ))}
        </div>

        <div className="flex gap-3 items-center">
          <button
            type="button"
            className="relative p-2 rounded-full hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="View Announcements"
            onClick={() => {
              setShowAnnouncements(true);
              setHasLandingAnnouncement(false);
              sessionStorage.setItem('landingAnnouncementRead', '1');
            }}
          >
            <BellIcon className="h-6 w-6 text-blue-600" />
            {hasLandingAnnouncement && (
              <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse"></span>
            )}
          </button>
          <motion.a
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href="/login"
            className="px-4 py-2 rounded-lg text-sm border border-gray-300 hover:border-blue-600 hover:text-blue-600 transition-all"
          >
            Login
          </motion.a>
          <motion.a
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href="/signup"
            className="px-5 py-2 text-sm rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-xl shadow-lg transition-all flex items-center gap-2"
          >
            Get Started
            <ArrowRightIcon className="h-4 w-4" />
          </motion.a>
        </div>
      </nav>
      <AnnouncementModal open={showAnnouncements} onClose={() => setShowAnnouncements(false)} />
    </motion.header>
  );
}
