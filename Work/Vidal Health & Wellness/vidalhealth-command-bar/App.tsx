import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import CommandBar from './components/CommandBar';
import { APPS } from './constants';
import { AppType } from './types';

const App: React.FC = () => {
  const [activeAppId, setActiveAppId] = useState<AppType>(null);
  const activeApp = APPS.find(a => a.id === activeAppId);

  const getBackgroundColor = () => {
    if (!activeApp) return '#F9F7F2';
    if (activeAppId === 'claims') return '#FFF5F1';
    if (activeAppId === 'policy') return '#F0F5FA';
    return activeApp.colors.tint;
  };

  return (
    <div 
      className="min-h-screen flex flex-col transition-all duration-700 ease-in-out" 
      style={{ backgroundColor: getBackgroundColor() }}
    >
      <Header />
      
      <main className="flex-1 flex flex-col items-center justify-start pt-28 pb-20 px-6">
        <section className="text-center mb-16 max-w-5xl flex flex-col items-center w-full">
          <div className="inline-block px-5 py-2 bg-[#E2E8E6] text-[#2C5F5D] rounded-full text-[11px] font-black uppercase tracking-[0.25em] mb-10 shadow-sm border border-black/5">
            Intelligent Insurance OS
          </div>
          
          <h1 className="text-[38px] sm:text-[60px] md:text-[86px] font-bold text-[#1F2937] mb-8 tracking-[-0.04em] leading-[0.95] whitespace-nowrap">
            Secure your <span className="text-[#2C5F5D] font-black">well-being.</span>
          </h1>
          
          <div className="max-w-xl mx-auto space-y-2">
            <p className="text-[18px] text-[#6B7280] font-medium leading-relaxed opacity-80">
              Universal access to health, claims, and policy insights.
            </p>
            <div className="flex items-center justify-center gap-2 text-[18px] text-[#6B7280] font-medium leading-relaxed">
              <span>Just ask or use</span>
              <span className="text-[#2C5F5D] font-black italic bg-[#E2E8E6] px-2.5 py-1 rounded-lg shadow-sm border border-[#2C5F5D]/10">@app</span>
              <span>for precision.</span>
            </div>
          </div>
        </section>

        <CommandBar onAppChange={setActiveAppId} />
      </main>

      <footer className="py-12 px-8 text-[#9CA3AF] text-[12px] border-t border-[#EBE8E0]/60 bg-white/30 backdrop-blur-sm">
        <div className="max-w-[900px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <span className="font-bold uppercase tracking-widest text-[#6B7280]/60">
            &copy; {new Date().getFullYear()} VidalHealth Assurance
          </span>
          <div className="flex gap-10 font-black uppercase tracking-[0.15em] text-[#6B7280]/80">
            <a href="#" className="hover:text-[#111827] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#111827] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#111827] transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;