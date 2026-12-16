
import React from 'react';
import { APPS } from '../constants';
import { AppType } from '../types';

interface AppsDropdownProps {
  onSelect: (appId: AppType) => void;
}

const AppsDropdown: React.FC<AppsDropdownProps> = ({ onSelect }) => {
  return (
    <div className="animate-dropdown absolute top-[calc(100%+12px)] left-0 w-[380px] bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-2xl z-[100]">
      <div className="px-6 pt-6 pb-5">
        <div className="flex items-center mb-5 px-1">
          <span className="mono text-[9px] font-bold text-slate-400 tracking-widest uppercase">
            Intelligence Modules
          </span>
        </div>
        
        <div className="flex flex-col gap-1.5">
          {APPS.map((app) => (
            <button
              key={app.id}
              onClick={() => onSelect(app.id)}
              className="group flex items-center gap-4 p-3.5 rounded-[18px] transition-all text-left hover:bg-slate-50 active:scale-[0.99]"
            >
              <div 
                className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: app.lightColor }}
              >
                <span className="text-xl grayscale group-hover:grayscale-0 transition-all">{app.icon}</span>
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800 text-[15px] tracking-tight leading-none flex items-center gap-1">
                  <span className="text-slate-300 font-light">@</span>
                  <span className="uppercase tracking-wide">{app.name}</span>
                </div>
                <div className="text-[12px] text-slate-400 font-medium mt-1 leading-snug">
                  {app.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="bg-slate-50/50 border-t border-slate-50 px-6 py-4 flex items-center justify-between">
        <span className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">Interface Switch</span>
        <kbd className="px-2 py-1 bg-white border border-slate-100 rounded-md text-[9px] text-slate-400 font-bold">TAB</kbd>
      </div>
    </div>
  );
};

export default AppsDropdown;
