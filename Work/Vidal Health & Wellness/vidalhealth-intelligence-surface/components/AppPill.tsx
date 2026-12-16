import React from 'react';
import { AppConfig } from '../types';
import { Icons } from '../constants';

interface AppPillProps {
  app: AppConfig;
  onRemove: () => void;
}

const AppPill: React.FC<AppPillProps> = ({ app, onRemove }) => {
  return (
    <div className="animate-pill inline-flex items-center gap-2.5 px-3.5 py-2 bg-[#F5F1E8] border border-[#EBE8E0] rounded-xl text-[#2D3436] shadow-sm hover:border-[#2C5F5D]/30 transition-all">
      <span className="text-lg leading-none scale-110">{app.icon}</span>
      <span className="text-[14px] font-black tracking-tight">
        <span className="text-[#6C757D] mr-0.5">@</span>{app.name}
      </span>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="w-5 h-5 rounded-lg flex items-center justify-center text-[#6C757D] hover:text-[#2C5F5D] hover:bg-[#FDFBF7] transition-all"
        aria-label="Remove app"
      >
        <Icons.X />
      </button>
    </div>
  );
};

export default AppPill;