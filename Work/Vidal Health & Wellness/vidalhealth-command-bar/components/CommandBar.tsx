import React, { useState, useRef, useEffect } from 'react';
import { Icons, APPS } from '../constants';
import { AppType, ExpansionState } from '../types';
import AppsDropdown from './AppsDropdown';
import ExpansionArea from './ExpansionArea';

interface CommandBarProps {
  onAppChange: (appId: AppType) => void;
}

const CommandBar: React.FC<CommandBarProps> = ({ onAppChange }) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<AppType>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [expansionState, setExpansionState] = useState<ExpansionState>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedApp = APPS.find(a => a.id === selectedAppId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    if (val.endsWith('@') && !selectedAppId) {
      setIsDropdownOpen(true);
    } else if (isDropdownOpen && !val.includes('@')) {
      setIsDropdownOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      setExpansionState('loading');
      setTimeout(() => setExpansionState('results'), 1500);
    }
  };

  const handleAppSelect = (appId: AppType) => {
    setSelectedAppId(appId);
    onAppChange(appId);
    setIsDropdownOpen(false);
    setInputValue('');
    inputRef.current?.focus();
    setExpansionState(null);
  };

  const handleRemoveApp = () => {
    setSelectedAppId(null);
    onAppChange(null);
    setExpansionState(null);
    setInputValue('');
  };

  const getCursorClass = () => {
    if (selectedAppId === 'hospital') return 'cursor-teal';
    if (selectedAppId === 'claims') return 'cursor-orange';
    if (selectedAppId === 'policy') return 'cursor-blue';
    return 'cursor-teal';
  };

  return (
    <div className="w-full max-w-[860px] mx-auto px-4">
      <div 
        ref={containerRef}
        className="rounded-[32px] bg-white relative overflow-visible shadow-[0_32px_80px_-20px_rgba(0,0,0,0.1)] border border-[#E5E7EB]/60 transition-all duration-500"
      >
        <div className="px-8 pt-8 pb-5 flex items-center gap-4 min-h-[80px]">
          {selectedApp && (
            <div 
              style={{ backgroundColor: selectedApp.colors.primary }}
              className="animate-pill inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-white shadow-md transition-all duration-300"
            >
              <span className="text-[13px] font-bold tracking-tight">@{selectedApp.name}</span>
              <button onClick={handleRemoveApp} className="hover:bg-black/10 rounded-full p-0.5 transition-colors">
                <Icons.X />
              </button>
            </div>
          )}
          <input 
            ref={inputRef}
            type="text" 
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={selectedApp?.placeholder || "What can I help you find today?"}
            className={`flex-1 bg-transparent border-none outline-none text-[22px] font-bold text-[#1F2937] placeholder-[#9CA3AF] py-1 tracking-tight ${getCursorClass()}`}
          />
          <button 
            className="text-[#9CA3AF] hover:text-[#111827] transition-colors p-2" 
            aria-label="Voice input"
          >
            <Icons.Mic />
          </button>
        </div>

        <div className="px-8 py-4 flex justify-between items-center border-t border-[#F1F5F9] bg-[#FAF9F6]/50 rounded-b-[32px]">
          <div className="flex items-center gap-1.5">
            <button className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#111827] hover:bg-gray-100 transition-all"><Icons.Plus /></button>
            <button className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#111827] hover:bg-gray-100 transition-all"><Icons.Paperclip /></button>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`p-2 rounded-lg transition-all ${isDropdownOpen ? 'bg-gray-100 text-[#111827]' : 'text-[#9CA3AF] hover:text-[#111827] hover:bg-gray-100'}`}
            >
              <Icons.At />
            </button>
            <div className="h-4 w-[1px] bg-[#E5E7EB] mx-3"></div>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black text-[#9CA3AF] hover:text-[#111827] uppercase tracking-[0.2em] transition-all">
              AI Assistant <Icons.ChevronDown />
            </button>
          </div>

          <div className="flex items-center gap-4">
             <button className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#111827] hover:bg-gray-100 transition-all" aria-label="History">
              <Icons.History />
            </button>
          </div>
          
          {isDropdownOpen && <AppsDropdown onSelect={handleAppSelect} />}
        </div>

        <div className={`expand-container overflow-hidden ${expansionState ? 'max-h-[1600px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <ExpansionArea 
            state={expansionState}
            selectedAppId={selectedAppId}
            onConfirm={() => setExpansionState('confirmed')}
          />
        </div>
      </div>
    </div>
  );
};

export default CommandBar;