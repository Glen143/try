import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  ChartBarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  BookOpenIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  ClockIcon,
  DocumentTextIcon,
  StarIcon,
  PlayIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

export default function Landing() {
  const [activeTab, setActiveTab] = useState("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    <div className="min-h-screen flex flex-col bg-white text-gray-800 overflow-hidden">
      {/* ✅ ENHANCED NAVIGATION */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/95 backdrop-blur-md shadow-lg" : "bg-transparent"
        }`}
      >
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3"
          >
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
              <AcademicCapIcon className="h-6 w-6 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">
              eScholar<span className="text-blue-600">Bansud</span>
            </h1>
          </motion.div>

          <div className="hidden lg:flex gap-8 text-sm font-medium">
            {["Home", "Features", "Process", "Testimonials", "Contact"].map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ y: -2 }}
                className={`relative transition-all ${
                  activeTab === tab.toLowerCase()
                    ? "text-blue-600 font-semibold"
                    : "text-gray-600 hover:text-blue-500"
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

          <div className="flex gap-3">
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
      </motion.header>

      {/* ✅ ENHANCED HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

        <div className="container mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center relative z-10">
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
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="/signup"
                className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-2xl hover:shadow-3xl transition-all flex items-center gap-3"
              >
                Start Your Journey
                <ArrowRightIcon className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </motion.a>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowVideoModal(true)}
                className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-blue-500 hover:text-blue-600 transition-all flex items-center gap-3"
              >
                <PlayIcon className="h-5 w-5" />
                Watch Demo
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

          {/* Hero Image/Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative bg-gradient-to-br from-white to-blue-50 rounded-3xl p-8 shadow-2xl border border-blue-100">
              {/* Floating Cards */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-4 -left-4 bg-white p-4 rounded-2xl shadow-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckBadgeIcon className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Approved</div>
                    <div className="text-xs text-gray-500">Scholarship</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: 2 }}
                className="absolute -bottom-4 -right-4 bg-white p-4 rounded-2xl shadow-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <DocumentTextIcon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Documents</div>
                    <div className="text-xs text-gray-500">Uploaded</div>
                  </div>
                </div>
              </motion.div>

              {/* Main Illustration */}
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-6">
                <img
                  src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
                  alt="Students celebrating graduation"
                  className="rounded-xl w-full h-80 object-cover shadow-md"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ✅ ENHANCED FEATURES SECTION */}
      <section id="features" className="py-20 bg-gray-50">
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
            {[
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
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: feature.delay }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-300"
              >
                <div className={`w-16 h-16 bg-${feature.color}-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`h-8 w-8 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ✅ HOW IT WORKS SECTION */}
      <section className="py-20 bg-white">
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
            {[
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
            ].map((item, index) => (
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

      {/* ✅ TESTIMONIALS SECTION */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Hear from students who transformed their education through our platform
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Maria Santos",
                program: "Academic Excellence Scholarship",
                testimonial: "The platform made applying so easy! I got approved in just 3 days and can now focus on my studies.",
                avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
              },
              {
                name: "Juan Dela Cruz",
                program: "Sports Scholarship",
                testimonial: "As an athlete, the flexible submission process was perfect. I could upload requirements after training.",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
              },
              {
                name: "Ana Reyes",
                program: "Arts & Culture Grant",
                testimonial: "The real-time tracking kept me informed throughout the process. No more waiting anxiously!",
                avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100"
              >
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-blue-600">{testimonial.program}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.testimonial}"</p>
                <div className="flex gap-1 mt-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon key={star} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ✅ CTA SECTION */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2"></div>
        
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Start Your Scholarship Journey?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of successful students who have already transformed their education with eScholarBansud
            </p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="/signup"
                className="px-8 py-4 bg-white text-blue-600 font-bold rounded-xl shadow-2xl hover:shadow-3xl transition-all flex items-center justify-center gap-3"
              >
                <span>Apply Now - It's Free</span>
                <ArrowRightIcon className="h-5 w-5" />
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="/login"
                className="px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
              >
                Existing Student? Login Here
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ✅ ENHANCED FOOTER */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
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
            <p>&copy; 2024 eScholarBansud. All rights reserved. | Proudly serving the students of Bansud</p>
          </div>
        </div>
      </footer>

      {/* ✅ VIDEO MODAL */}
      {showVideoModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowVideoModal(false)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-6 max-w-4xl w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowVideoModal(false)}
              className="absolute -top-4 -right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
            <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <PlayIcon className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600">Platform Demo Video</p>
                <p className="text-sm text-gray-500 mt-2">(Video player would be embedded here)</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}