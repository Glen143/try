import React from 'react';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

export default function SidebarLogout({ onLogoutClick }) {
  return (
    <div className="p-6 border-t border-gray-200 h-full flex flex-col justify-end">
      <button
        onClick={onLogoutClick}
        className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 border border-transparent hover:border-red-200"
      >
        <ArrowRightOnRectangleIcon className="h-5 w-5" />
        <span className="font-medium">Logout</span>
      </button>
    </div>
  );
}
