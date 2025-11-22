// components/Features.js
import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpenIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  ChartBarIcon,
  ClockIcon,
  ShieldCheckIcon
} from "@heroicons/react/24/outline";

const Features = ({ id = 'features' }) => {
  const features = [
    {
      icon: BookOpenIcon,
      title: "Easy Application Process",
      description: "Step-by-step guidance with auto-save feature. Complete your application in minutes, not hours.",
      color: "blue",
      delay: 0.1
    },
    {
      icon: CheckBadgeIcon,
      title: "Real-time Tracking",
      description: "Monitor your application status with live updates. Know exactly where you stand at all times.",
      color: "green",
      delay: 0.2
    },
    {
      icon: ShieldCheckIcon,
      title: "Secure & Private",
      description: "Bank-level security protects your personal information and documents.",
      color: "purple",
      delay: 0.3
    },
    {
      icon: UserGroupIcon,
      title: "24/7 Support",
      description: "Get help whenever you need it from our dedicated student support team.",
      color: "orange",
      delay: 0.4
    },
    {
      icon: ClockIcon,
      title: "Fast Approval",
      description: "Our streamlined process means faster decisions on your scholarship applications.",
      color: "red",
      delay: 0.5
    },
    {
      icon: ChartBarIcon,
      title: "Progress Analytics",
      description: "Track your academic progress and scholarship performance with detailed insights.",
      color: "indigo",
      delay: 0.6
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
      green: { bg: 'bg-green-100', text: 'text-green-600' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
      orange: { bg: 'bg-orange-100', text: 'text-orange-600' },
      red: { bg: 'bg-red-100', text: 'text-red-600' },
      indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600' }
    };
    return colors[color] || colors.blue;
  };

  return (
    <section id={id} className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Why Choose eScholarBansud?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            We've designed every aspect of our platform to make your scholarship journey smooth and successful
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const colorClasses = getColorClasses(feature.color);
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: feature.delay }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-300"
              >
                <div className={`w-16 h-16 ${colorClasses.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`h-8 w-8 ${colorClasses.text}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;