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
    <header className="flex justify-between items-center px-8 py-5 bg-[#FDFBF7] border-b border-[#EBE8E0]">
      <div className="flex items-center gap-4 group cursor-pointer">
        <div className="w-9 h-9 bg-[#2C5F5D] rounded-[10px] flex items-center justify-center shadow-lg shadow-[#2C5F5D]/10 group-hover:scale-110 transition-transform">
          <span className="text-white font-black text-sm tracking-tighter">VH</span>
        </div>
        <span className="text-xl font-black tracking-tight text-[#2D3436]">VidalHealth</span>
      </div>
      
      <div className="flex items-center gap-5">
        <div className="relative hidden lg:block">
          <input 
            type="text" 
            placeholder="Search resources..." 
            className="w-72 bg-[#F5F1E8] border border-transparent rounded-full px-5 py-2.5 text-[14px] font-medium focus:bg-white focus:border-[#2C5F5D]/20 focus:ring-4 focus:ring-[#2C5F5D]/5 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6C757D] hover:text-[#2C5F5D] hover:bg-[#F5F1E8] transition-all"
            aria-label="Toggle Fullscreen"
          >
            <Icons.Fullscreen />
          </button>

          <button className="w-10 h-10 rounded-full bg-[#EBE8E0] overflow-hidden border-2 border-transparent hover:border-[#2C5F5D] transition-all">
            <img 
              src="https://picsum.photos/seed/vidal/120/120" 
              alt="User profile" 
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;