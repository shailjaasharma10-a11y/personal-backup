
import React from 'react';
import { APPS } from '../constants';
import { AppType } from '../types';

interface AppsDropdownProps {
  onSelect: (appId: AppType) => void;
}

const AppsDropdown: React.FC<AppsDropdownProps> = ({ onSelect }) => {
  return (
    <div className="animate-dropdown absolute top-[calc(100%+12px)] left-0 w-[420px] bg-white border border-[#D1D5DB] rounded-[32px] p-5 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] z-50 overflow-hidden">
      <div className="flex items-center px-2 py-1 mb-4">
        <span className="text-[11px] font-black text-[#6B7280] tracking-[0.3em] uppercase">
          Health Modules
        </span>
        <div className="h-[1px] flex-1 bg-[#F3F4F6] ml-5"></div>
      </div>
      
      <div className="flex flex-col gap-2">
        {APPS.map((app) => (
          <button
            key={app.id}
            onClick={() => onSelect(app.id)}
            style={{ 
              '--hover-bg': app.colors.hover,
              '--active-color': app.colors.primary 
            } as any}
            className="group flex items-center gap-5 p-3.5 hover:bg-[var(--hover-bg)] rounded-[24px] transition-all text-left border border-transparent hover:border-[#E5E7EB]"
          >
            <div 
              style={{ backgroundColor: app.colors.tint }}
              className="w-14 h-14 rounded-[20px] border border-[#E5E7EB] flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-all duration-300 shadow-sm"
            >
              <div className="group-hover:opacity-0 transition-opacity duration-300 absolute">
                {app.icon}
              </div>
              <div 
                style={{ backgroundColor: app.colors.primary }}
                className="w-14 h-14 rounded-[20px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                 {app.icon}
              </div>
            </div>
            <div className="flex-1">
              <div className="font-black text-[#1F2937] text-[17px] leading-tight mb-0.5 group-hover:text-[var(--active-color)] transition-colors">
                <span className="opacity-40 font-bold mr-0.5">@</span>{app.name}
              </div>
              <div className="text-[13px] text-[#6B7280] font-medium leading-tight">
                {app.description}
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-[#F3F4F6] px-2">
        <div className="flex items-center justify-between text-[11px] text-[#6B7280] font-black uppercase tracking-widest">
          <span>Jump to...</span>
          <div className="flex gap-1.5">
            <kbd className="px-2 py-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[10px] shadow-sm text-[#374151] font-bold">TAB</kbd>
            <kbd className="px-2 py-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[10px] shadow-sm text-[#374151] font-bold">↵</kbd>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppsDropdown;
