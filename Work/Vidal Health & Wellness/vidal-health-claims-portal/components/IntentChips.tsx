
import React from 'react';
import { Stethoscope, FileText, Hospital, Navigation2, Paperclip } from 'lucide-react';

const CHIPS = [
  { label: 'Check Coverage', icon: <Stethoscope size={16} /> },
  { label: 'File Claim', icon: <FileText size={16} /> },
  { label: 'Find Hospital', icon: <Hospital size={16} /> },
  { label: 'Track Claim', icon: <Navigation2 size={16} /> },
  { label: 'Upload Documents', icon: <Paperclip size={16} /> },
];

export const IntentChips: React.FC = () => {
  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar animate-in fade-in slide-in-from-top-4 duration-500">
      {CHIPS.map((chip, idx) => (
        <button
          key={idx}
          className="flex items-center gap-2 whitespace-nowrap px-5 py-3 rounded-full bg-white/95 border border-teal-500/10 text-gray-700 shadow-sm hover:bg-teal-500 hover:text-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
        >
          <span className="opacity-80">{chip.icon}</span>
          <span className="satoshi-medium text-sm">{chip.label}</span>
        </button>
      ))}
    </div>
  );
};
