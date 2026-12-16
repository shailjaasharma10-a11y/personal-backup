
import React from 'react';
import { Search, Bell } from 'lucide-react';

export const TopBar: React.FC = () => {
  return (
    <div className="flex items-center justify-between py-6 px-6 lg:px-12">
      {/* Search - Minimal Pill */}
      <div className="hidden md:flex items-center gap-3 w-full max-w-md">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#153D3D]/40 w-4 h-4 transition-colors group-hover:text-[#153D3D]/60" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full pl-10 pr-4 py-3 bg-white/60 border border-transparent rounded-full text-sm text-[#153D3D] placeholder:text-[#153D3D]/30 focus:outline-none focus:ring-0 focus:bg-white focus:shadow-[0_4px_20px_rgba(21,61,61,0.05)] transition-all"
          />
        </div>
      </div>
      
      {/* Notifications - Simple Dot */}
      <div className="flex items-center gap-4 ml-auto">
        <button className="p-3 bg-white/60 rounded-full text-[#153D3D]/60 hover:text-[#153D3D] hover:bg-white hover:shadow-lg hover:shadow-[#153D3D]/5 transition-all relative">
            <Bell size={20} />
            <span className="absolute top-3 right-3.5 w-1.5 h-1.5 bg-[#C05D4D] rounded-full border border-white"></span>
        </button>
      </div>
    </div>
  );
};
