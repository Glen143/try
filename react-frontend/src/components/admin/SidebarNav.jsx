import React from 'react';
import { ChartBarIcon, UsersIcon, BellIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

export default function SidebarNav({ activeTab, setActiveTab, onNavClick, pendingCount = 0 }) {
  const items = [
    { id: 'dashboard', name: 'Dashboard', icon: ChartBarIcon },
    { id: 'students', name: 'Students', icon: UsersIcon },
    { id: 'applicants', name: 'Applicants', icon: UsersIcon },
    { id: 'requirements', name: 'Requirements', icon: DocumentTextIcon },
    { id: 'announcements', name: 'Announcements', icon: BellIcon },
  ];

  return (
    <nav className="p-4 space-y-2">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavClick ? onNavClick(item.id) : setActiveTab(item.id)}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
            activeTab === item.id
              ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 border border-blue-200'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <item.icon className="h-5 w-5" />
          <span className="font-medium">{item.name}</span>
          {item.id === 'applicants' && pendingCount > 0 && (
            <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">{pendingCount}</span>
          )}
        </button>
      ))}
    </nav>
  );
}
