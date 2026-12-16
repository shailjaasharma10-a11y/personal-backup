
import React, { useState } from 'react';
import { Icons } from '../constants';

const Header: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <header className="flex justify-between items-center px-10 py-6 bg-transparent border-b border-slate-50">
      <div className="flex items-center gap-3 group cursor-pointer">
        <div className="w-8 h-8 bg-slate-900 rounded-[8px] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
          <span className="text-white font-bold text-[10px] tracking-tight">VH</span>
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-800">VidalHealth</span>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative hidden lg:block">
          <input 
            type="text" 
            placeholder="Search platform..." 
            className="w-64 bg-slate-50/50 border border-transparent rounded-full px-5 py-2 text-[13px] font-medium focus:bg-white focus:border-slate-100 focus:ring-4 focus:ring-slate-500/5 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={toggleFullscreen}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-slate-900 hover:bg-slate-50 transition-all"
          >
            <Icons.Fullscreen />
          </button>

          <button className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden border-2 border-transparent hover:border-slate-200 transition-all">
            <img 
              src="https://picsum.photos/seed/vidal/120/120" 
              alt="Profile" 
              className="w-full h-full object-cover grayscale opacity-80"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
