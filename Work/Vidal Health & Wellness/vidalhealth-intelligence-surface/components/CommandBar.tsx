
import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../constants';
import { AppointmentIntent, MemberType } from '../types';
import AppsDropdown from './AppsDropdown';

interface CommandBarProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
  activeIntent: AppointmentIntent | null;
  selectedMember: MemberType;
  onSelectMember: (member: MemberType) => void;
  onUpdateIntent: (updates: Partial<AppointmentIntent>) => void;
  onReset: () => void;
}

const CommandBar: React.FC<CommandBarProps> = ({
  onSearch,
  isSearching,
  activeIntent,
  selectedMember,
  onSelectMember,
  onUpdateIntent,
  onReset
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showApps, setShowApps] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'member' | 'specialty' | 'date' | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const MEMBERS: MemberType[] = ['Self', 'Wife', 'Father', 'Mother', 'Son'];
  const SPECIALTIES = ['Orthopaedic', 'General Practice', 'Cardiology', 'Dental', 'Dermatology'];
  const DATES = ['Today', 'Tomorrow', 'This Weekend'];

  useEffect(() => {
    if (!activeIntent) setInputValue('');
  }, [activeIntent]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
        setShowApps(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      onSearch(inputValue);
      setInputValue('');
      setActiveDropdown(null);
      setShowApps(false);
    }
    if (e.key === '@') setShowApps(true);
  };

  const toggleDropdown = (type: 'member' | 'specialty' | 'date') => {
    setActiveDropdown(activeDropdown === type ? null : type);
  };

  return (
    <div className="w-full flex flex-col items-center">

      {!activeIntent && !isSearching && (
        <div className="flex items-center gap-2 mb-8 animate-reveal">
          {MEMBERS.map(m => (
            <button
              key={m}
              onClick={() => onSelectMember(m)}
              className={`px-5 py-1.5 rounded-full text-[11px] font-bold tracking-[0.15em] transition-all uppercase ${selectedMember === m ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      <div className={`w-full max-w-3xl px-6 transition-all duration-[800ms] ${activeIntent ? 'max-w-[560px]' : ''}`} ref={dropdownRef}>
        <div
          className={`relative surface-glass rounded-full flex items-center gap-4 transition-all duration-[800ms] group ${activeIntent ? 'px-6 py-4 border-slate-100 shadow-xl' : 'px-8 py-6 shadow-[var(--shadow-float)] border-white/50 backdrop-blur-xl'}`}
          style={{ boxShadow: activeIntent ? 'var(--shadow-inner-glow)' : 'var(--shadow-float)' }}
        >
          <button
            onClick={() => setShowApps(!showApps)}
            className={`transition-all duration-300 hover:scale-110 ${activeIntent ? 'text-[var(--sarvam-primary)]' : 'text-slate-300 group-hover:text-[var(--sarvam-secondary)]'}`}
          >
            <Icons.At className={activeIntent ? "w-4 h-4" : "w-6 h-6"} />
          </button>

          <input
            type="text"
            autoFocus
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={activeIntent ? "Refine details..." : "Search care, claims, or policy..."}
            className={`flex-1 bg-transparent border-none outline-none text-slate-800 tracking-tight placeholder-slate-400/70 transition-all ${activeIntent ? 'text-[18px] font-medium' : 'text-[24px] font-light'}`}
          />

          <div className="flex items-center gap-3">
            {activeIntent && (
              <button onClick={onReset} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-slate-600 transition-all">
                <Icons.X className="w-4 h-4" />
              </button>
            )}
            {!activeIntent && (
              <button className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-[var(--sarvam-primary)] transition-all hover:bg-indigo-50/50">
                <Icons.Mic className="w-5 h-5" />
              </button>
            )}
          </div>

          {showApps && <AppsDropdown onSelect={() => setShowApps(false)} />}
        </div>

        {activeIntent && !isSearching && (
          <div className={`flex items-center justify-center gap-3 mt-8 animate-reveal relative z-[60] transition-all duration-500 ease-in-out ${activeIntent.detectedSymptom ? 'opacity-0 scale-95 -translate-y-2 pointer-events-none' : 'opacity-100 scale-100 translate-y-0'}`}>
            <div className="relative">
              <button
                onClick={() => toggleDropdown('member')}
                className={`px-4 py-2 border rounded-full flex items-center gap-2.5 transition-all hover:bg-white ${activeDropdown === 'member' ? 'bg-white border-indigo-100 shadow-md' : 'bg-slate-50/50 border-slate-100'}`}
              >
                <Icons.Profile className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{activeIntent.member}</span>
                <Icons.ChevronDown className="w-2.5 h-2.5 text-slate-300" />
              </button>
              {activeDropdown === 'member' && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-40 bg-white rounded-2xl shadow-xl p-1.5 z-[100] animate-dropdown border border-slate-50">
                  {MEMBERS.map(m => (
                    <button
                      key={m}
                      onClick={() => { onUpdateIntent({ member: m }); setActiveDropdown(null); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-[10px] font-bold transition-all uppercase tracking-wider ${activeIntent.member === m ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeIntent.specialty && (
              <div className="relative">
                <button
                  onClick={() => toggleDropdown('specialty')}
                  className={`px-4 py-2 border rounded-full flex items-center gap-2.5 transition-all hover:bg-white ${activeDropdown === 'specialty' ? 'bg-white border-indigo-100 shadow-md' : 'bg-slate-50/50 border-slate-100'}`}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{activeIntent.specialty}</span>
                  <Icons.ChevronDown className="w-2.5 h-2.5 text-slate-300" />
                </button>
                {activeDropdown === 'specialty' && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white rounded-2xl shadow-xl p-1.5 z-[100] animate-dropdown border border-slate-50">
                    {SPECIALTIES.map(s => (
                      <button
                        key={s}
                        onClick={() => { onUpdateIntent({ specialty: s }); setActiveDropdown(null); }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-[10px] font-bold transition-all uppercase tracking-wider ${activeIntent.specialty === s ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => toggleDropdown('date')}
                className={`px-4 py-2 border rounded-full flex items-center gap-2.5 transition-all hover:bg-white ${activeDropdown === 'date' ? 'bg-white border-indigo-100 shadow-md' : 'bg-slate-50/50 border-slate-100'}`}
              >
                <Icons.Calendar className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{activeIntent.date}</span>
                <Icons.ChevronDown className="w-2.5 h-2.5 text-slate-300" />
              </button>
              {activeDropdown === 'date' && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-40 bg-white rounded-2xl shadow-xl p-1.5 z-[100] animate-dropdown border border-slate-50">
                  {DATES.map(d => (
                    <button
                      key={d}
                      onClick={() => { onUpdateIntent({ date: d }); setActiveDropdown(null); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-[10px] font-bold transition-all uppercase tracking-wider ${activeIntent.date === d ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandBar;
