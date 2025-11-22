// components/Process.js
import React from 'react';
import { motion } from 'framer-motion';
import {
  UserGroupIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CheckBadgeIcon
} from "@heroicons/react/24/outline";

const Process = ({ id = 'process' }) => {
  const steps = [
    { 
      step: "01", 
      title: "Create Account", 
      description: "Sign up and verify your student profile in minutes",
      icon: UserGroupIcon
    },
    { 
      step: "02", 
      title: "Submit Requirements", 
      description: "Upload your documents through our secure portal",
      icon: DocumentTextIcon
    },
    { 
      step: "03", 
      title: "Track Progress", 
      description: "Monitor your application status in real-time",
      icon: ChartBarIcon
    },
    { 
      step: "04", 
      title: "Get Approved", 
      description: "Receive your scholarship confirmation and benefits",
      icon: CheckBadgeIcon
    }
  ];

  return (
    <section id={id} className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How It Works in 4 Simple Steps
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            From application to approval - we've made the process incredibly simple
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="text-center group relative"
            >
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto group-hover:scale-110 transition-transform shadow-lg">
                  {item.step}
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border">
                  <item.icon className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
              <p className="text-gray-600">{item.description}</p>
              
              {/* Connecting line between steps */}
              {index < 3 && (
                <div className="hidden lg:block absolute top-10 left-1/2 w-full h-0.5 bg-gradient-to-r from-blue-200 to-purple-200 -z-10"></div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Process;