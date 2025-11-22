// components/Contact.js
import React from 'react';
import { motion } from 'framer-motion';
import {
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  ClockIcon,
  AcademicCapIcon
} from "@heroicons/react/24/outline";

const Contact = ({ id = 'contact' }) => {
  return (
    <footer id={id} className="bg-gray-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold">eScholarBansud</span>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Empowering students through accessible education and financial assistance programs in Bansud and beyond.
            </p>
            <div className="flex gap-4">
              {["facebook", "twitter", "instagram", "linkedin"].map((social) => (
                <motion.a
                  key={social}
                  whileHover={{ scale: 1.1, y: -2 }}
                  href="#"
                  className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
                >
                  <span className="font-semibold text-sm">{social[0]}</span>
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-3 text-gray-400">
              {["Home", "About Us", "Scholarship Programs", "Application Process", "FAQ", "Contact"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="font-semibold text-lg mb-6">Programs</h4>
            <ul className="space-y-3 text-gray-400">
              {["Academic Scholarship", "Sports Scholarship", "Arts Scholarship", "Need-Based Grant", "Merit Scholarship", "STEM Scholarship"].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-6">Contact Info</h4>
            <div className="space-y-4 text-gray-400">
              <div className="flex items-center gap-3">
                <MapPinIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                <span>Bansud, Oriental Mindoro</span>
              </div>
              <div className="flex items-center gap-3">
                <PhoneIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                <span>+63 912 345 6789</span>
              </div>
              <div className="flex items-center gap-3">
                <EnvelopeIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                <span>info@escholarbansud.gov.ph</span>
              </div>
              <div className="flex items-center gap-3">
                <ClockIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                <span>Mon - Fri: 8:00 AM - 5:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p>&copy; 2025 eScholarBansud. All rights reserved. | Proudly serving the students of Bansud</p>
        </div>
      </div>
    </footer>
  );
};

export default Contact;