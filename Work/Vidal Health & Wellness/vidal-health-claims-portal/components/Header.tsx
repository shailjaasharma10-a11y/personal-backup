
import React from 'react';
import { ChevronDown, Bell, User } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="h-16 px-4 sm:px-8 border-b border-gray-100 bg-white flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-6">
        {/* Logo Placeholder */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">V</div>
          <span className="satoshi-bold text-gray-900 text-lg hidden sm:block">Vidal Health</span>
        </div>
        
        {/* Policy Selector */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors">
          <span className="text-xs satoshi-medium text-gray-500 uppercase tracking-wider">Policy</span>
          <span className="text-sm satoshi-bold text-gray-800">SF-BAJAJ FINSERV PARENT/2025</span>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-gray-500 hover:bg-gray-50 rounded-full relative transition-colors">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border-2 border-white"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-2 border-l border-gray-100">
          <div className="hidden sm:block text-right">
            <p className="text-sm satoshi-bold text-gray-900 leading-tight">Shantanu P.</p>
            <p className="text-[11px] satoshi-medium text-gray-500">Premium Member</p>
          </div>
          <div className="w-9 h-9 bg-teal-50 rounded-full border border-teal-100 flex items-center justify-center text-teal-600 cursor-pointer hover:bg-teal-100 transition-colors">
            <User size={18} />
          </div>
        </div>
      </div>
    </header>
  );
};
