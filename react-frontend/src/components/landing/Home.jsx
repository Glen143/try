// components/Home.js
import React from 'react';
import { motion } from 'framer-motion';
import { 
  StarIcon, 
  ArrowRightIcon, 
  PlayIcon,
  CheckBadgeIcon,
  DocumentTextIcon 
} from "@heroicons/react/24/outline";

const Home = ({ id = 'home', onApply, onTabChange }) => {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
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
    <section id={id} className="relative min-h-screen flex items-center justify-center pt-20">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50"></div>
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="container mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center relative z-10">
        {/* Embedded video in the Home page box */}
        <div className="mb-8 lg:mb-0 flex justify-center">
          <div className="w-full max-w-xl aspect-video rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-black">
            <iframe
              src="https://www.youtube.com/embed/IpayDeWxQOU?autoplay=1&mute=1&rel=0"
              title="Bansud PESO Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-80 object-cover rounded-xl shadow-md"
            ></iframe>
          </div>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <motion.div
            variants={fadeInUp}
            className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6"
          >
            <StarIcon className="h-4 w-4" />
            Trusted by 500+ Students
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-5xl lg:text-6xl font-bold leading-tight"
          >
            Unlock Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Educational
            </span>{" "}
            Potential
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="mt-6 text-xl text-gray-600 max-w-2xl leading-relaxed"
          >
            Transform your future with seamless scholarship applications. 
            Track progress, submit requirements, and get approved faster with 
            our digital platform designed for students.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-4 mt-8"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onApply}
              className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-2xl hover:shadow-3xl transition-all flex items-center gap-3"
            >
              Start Your Journey
              <ArrowRightIcon className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-3 gap-8 mt-12 max-w-md"
          >
            {[
              { number: "500+", label: "Students Helped" },
              { number: "₱2M+", label: "Funds Disbursed" },
              { number: "95%", label: "Success Rate" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stat.number}</div>
                <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
};

export default Home;