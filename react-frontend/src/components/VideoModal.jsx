// components/VideoModal.js
import React from 'react';
import { motion } from 'framer-motion';
import { XMarkIcon, PlayIcon } from "@heroicons/react/24/outline";

const VideoModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl p-6 max-w-4xl w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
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
  );
};

export default VideoModal;