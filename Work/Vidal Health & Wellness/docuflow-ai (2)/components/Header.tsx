
import React from 'react';
import { FileText, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/50 supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
            <FileText className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight">
            DocuFlow AI
          </h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50/80 text-indigo-700 border border-indigo-100/50 backdrop-blur-sm shadow-sm">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-200" />
            Gemini 3 Flash
          </span>
        </div>
      </div>
    </header>
  );
};
