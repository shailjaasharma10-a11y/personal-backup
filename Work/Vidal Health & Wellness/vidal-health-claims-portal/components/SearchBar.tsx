
import React from 'react';
import { Search, Mic, X } from 'lucide-react';

export type MatchStatus = 'idle' | 'match' | 'partial' | 'no-match';

interface SearchBarProps {
  query: string;
  onChange: (val: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onClear: () => void;
  onToggleVoice: () => void;
  isFocused: boolean;
  isListening: boolean;
  matchStatus?: MatchStatus;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  query, 
  onChange, 
  onFocus, 
  onBlur, 
  onClear,
  onToggleVoice,
  isFocused,
  isListening,
  matchStatus = 'idle'
}) => {
  const getBorderColor = () => {
    if (isListening) return 'border-teal-500 ring-teal-500/20';
    if (!isFocused && query.length === 0) return 'border-transparent ring-transparent';
    if (matchStatus === 'match') return 'border-teal-500 ring-teal-500/20';
    if (matchStatus === 'no-match') return 'border-orange-400 ring-orange-500/10';
    if (matchStatus === 'partial') return 'border-blue-400 ring-blue-500/10';
    return 'border-gray-100 ring-teal-500/5';
  };

  return (
    <div 
      className={`relative h-16 w-full bg-white rounded-[24px] flex items-center px-6 transition-all duration-300 z-30 border-2 ${getBorderColor()} ${
        isFocused || query.length > 0 || isListening
        ? 'shadow-[0_20px_50px_rgba(0,0,0,0.08)] ring-4' 
        : 'shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-1px_rgba(0,0,0,0.06)]'
      }`}
    >
      {/* Search Icon */}
      <div className="relative flex-shrink-0 ml-1 mr-4">
        <Search className={`transition-colors duration-300 ${isFocused ? 'text-teal-500' : 'text-gray-400'}`} size={20} />
        {matchStatus === 'no-match' && !isListening && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white"></span>
        )}
      </div>
      
      {/* Input Field */}
      <input
        type="text"
        value={isListening ? '' : query}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={isListening ? "Listening..." : "Ask about your policy, claims, or hospitals..."}
        className={`flex-grow bg-transparent border-none focus:outline-none text-[16px] satoshi-regular transition-all ${
          isListening ? 'placeholder:text-teal-600/60 placeholder:animate-pulse italic' : 'text-gray-900 placeholder:text-gray-400'
        }`}
      />

      {/* Action Buttons Container */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Clear Button - Conditionally Visible */}
        {query.length > 0 && !isListening && (
          <button 
            onClick={onClear}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-all duration-150 animate-in fade-in zoom-in-90"
            title="Clear search"
          >
            <X size={16} />
          </button>
        )}

        {/* Voice Input Button */}
        <button 
          onClick={onToggleVoice}
          className={`w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full transition-all duration-300 relative group ${
            isListening 
            ? 'bg-teal-500/10' 
            : 'hover:bg-teal-50 hover:scale-105'
          }`}
          title="Voice search"
        >
          {isListening && (
            <span className="absolute inset-0 rounded-full border-2 border-teal-500 animate-ping opacity-25"></span>
          )}
          <Mic 
            size={20} 
            className={`transition-all duration-300 ${
              isListening ? 'text-teal-500 scale-110' : 'text-teal-500 group-hover:text-teal-600'
            }`} 
          />
        </button>
      </div>
    </div>
  );
};
