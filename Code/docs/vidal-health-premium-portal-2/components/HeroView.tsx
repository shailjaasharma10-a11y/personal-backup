import React, { useState, useEffect } from 'react';
import { AGENTS } from '../constants';

interface HeroViewProps {
  onSearch: (query: string) => void;
  onAgentSelect: (agentId: string) => void;
}

const HeroView: React.FC<HeroViewProps> = ({ onSearch, onAgentSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [placeholder, setPlaceholder] = useState("Tell me what you need...");

  useEffect(() => {
    // Placeholder cycle
    const placeholders = [
      "Tell me what you need...",
      "Try 'File a claim for knee surgery'",
      "Try 'Find a network hospital near me'",
      "Try 'Check my OPD balance'"
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % placeholders.length;
      setPlaceholder(placeholders[i]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      onSearch(searchTerm);
    }
  };

  return (
    <div className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden mesh-gradient perspective-1000">
      
      <div className="z-10 w-full max-w-5xl px-6 flex flex-col items-center animate-fade-in preserve-3d">
        <h1 className="text-4xl md:text-6xl font-black text-white mb-8 text-center drop-shadow-lg tracking-tight">
          Welcome back, Rohan.
        </h1>

        {/* Premium Search Bar */}
        <div className="w-full max-w-2xl relative group mb-20 z-20">
          <div className="absolute inset-0 bg-white opacity-20 rounded-2xl blur-xl group-hover:opacity-30 transition-opacity duration-300"></div>
          <div className="relative bg-white/80 backdrop-blur-xl rounded-2xl shadow-glass flex items-center p-2 border border-white/50 transition-all duration-300">
            <div className="p-3 text-neutral-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="flex-grow bg-transparent border-none outline-none text-xl text-neutral-800 placeholder-neutral-500 px-2 font-medium"
              placeholder={placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            <button 
              className="p-3 rounded-xl transition-all duration-200 bg-medical/10 hover:bg-medical/20 text-medical cursor-default"
              title="Voice search coming soon"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
            </button>
          </div>
          
          {/* Recent Searches / Suggestions (Mock) */}
          {!searchTerm && (
             <div className="absolute top-full left-4 right-4 mt-2 flex gap-2 overflow-x-auto scrollbar-hide opacity-0 group-hover:opacity-100 transition-opacity duration-300">
               {['Recent: Knee Surgery', 'Trending: OPD Claims', 'Trending: Find Hospital'].map(s => (
                 <button key={s} onClick={() => onSearch(s.replace('Recent: ', '').replace('Trending: ', ''))} className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-neutral-600 shadow-sm whitespace-nowrap hover:bg-white hover:text-medical transition-colors">
                   {s}
                 </button>
               ))}
             </div>
          )}
        </div>

        {/* 3D Agent Grid */}
        <div className="w-full perspective-1000">
          <h2 className="text-white/90 text-xl font-bold mb-8 text-center tracking-wide">Or choose an agent to help you:</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {AGENTS.map((agent, index) => (
              <div
                key={agent.id}
                onClick={() => onAgentSelect(agent.id)}
                className="group relative h-48 cursor-pointer preserve-3d transition-transform duration-500 hover:-translate-y-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                 {/* Card Body */}
                <div className="absolute inset-0 bg-white/90 hover:bg-white backdrop-blur-md rounded-2xl p-6 shadow-xl flex flex-col items-center justify-between border-b-4 border-transparent hover:border-medical transition-all">
                   <div className="absolute -top-6 w-16 h-16 rounded-2xl bg-gradient-to-br from-white to-neutral-100 shadow-lg flex items-center justify-center text-3xl transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                     {agent.icon}
                   </div>
                   <div className="mt-8 text-center">
                     <h3 className="text-xl font-black text-neutral-800">{agent.name}</h3>
                     <p className="text-sm text-neutral-500 font-medium mt-1">{agent.subtitle}</p>
                   </div>
                   <div className="w-full pt-4 border-t border-neutral-100 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="text-xs font-bold text-medical">{agent.description}</span>
                      <span className="text-medical">→</span>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroView;