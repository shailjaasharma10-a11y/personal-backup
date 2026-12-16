
import React, { useState } from 'react';
import { UploadZone } from './UploadZone';
import { FileCard } from './FileCard';
import { DocumentItem } from '../types';
// Fixed: Added ShieldCheck to the lucide-react imports to resolve "Cannot find name 'ShieldCheck'" error.
import { ChevronRight, Smartphone, LayoutGrid, Cloud, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HeroSectionProps {
  documents: DocumentItem[];
  onFilesAdded: (files: File[]) => void;
  isProcessing: boolean;
  onProcessComplete: () => void;
  isActive: boolean;
  onPreview: (doc: DocumentItem) => void;
}

type UploadMethod = 'COMPUTER' | 'MOBILE' | 'CLOUD';

export const HeroSection: React.FC<HeroSectionProps> = ({ documents, onFilesAdded, isProcessing, onProcessComplete, isActive, onPreview }) => {
  const [activeMethod, setActiveMethod] = useState<UploadMethod>('COMPUTER');
  const hasFiles = documents.length > 0;
  
  if (!isActive) return null;

  return (
    <div className="w-full flex flex-col gap-10 animate-fade-in py-4">
      
      {/* Dynamic Header Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-4">
          <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#153D3D]/5 flex items-center justify-center text-[#153D3D]">
                <Sparkles size={20} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#153D3D] tracking-tight">Evidence Workbench</h2>
                <p className="text-[#153D3D]/40 text-xs font-medium uppercase tracking-widest">Map clinical records to policy clauses</p>
              </div>
          </div>
          <div className="p-1.5 bg-white/60 backdrop-blur-md rounded-2xl flex gap-1 border border-[#153D3D]/5 shadow-sm">
             <MethodBtn icon={<LayoutGrid size={15} />} label="Files" active={activeMethod === 'COMPUTER'} onClick={() => setActiveMethod('COMPUTER')} />
             <MethodBtn icon={<Smartphone size={15} />} label="Mobile Scan" active={activeMethod === 'MOBILE'} onClick={() => setActiveMethod('MOBILE')} />
             <MethodBtn icon={<Cloud size={15} />} label="Direct Fetch" active={activeMethod === 'CLOUD'} onClick={() => setActiveMethod('CLOUD')} />
          </div>
      </div>

      {/* Workspace Area */}
      <div className="w-full relative">
        <AnimatePresence mode="wait">
            {!hasFiles ? (
                <motion.div 
                    key="empty" 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full h-[320px]"
                >
                    <UploadZone onFilesAdded={onFilesAdded} isProcessing={isProcessing} variant="hero" />
                </motion.div>
            ) : (
                <motion.div 
                    key="grid" 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {documents.map((doc) => (
                        <FileCard key={doc.id} document={doc} onPreview={onPreview} />
                    ))}
                    <UploadZone onFilesAdded={onFilesAdded} isProcessing={isProcessing} variant="card" />
                </motion.div>
            )}
        </AnimatePresence>
      </div>

      {/* Action Suite */}
      {hasFiles && (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-10 border-t border-[#153D3D]/5"
        >
            <div className="flex items-center gap-5 p-5 bg-[#153D3D]/5 rounded-[2rem] border border-[#153D3D]/5 flex-1 max-w-xl">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#153D3D] shadow-sm shrink-0">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <p className="text-[11px] font-black text-[#153D3D] uppercase tracking-widest mb-1">Pre-Audit Engine Active</p>
                    <p className="text-[12px] text-[#153D3D]/60 leading-snug font-medium">Gemini will cross-verify these {documents.length} files against Section 4.2 of your Premier Policy.</p>
                </div>
            </div>

            <button 
                onClick={onProcessComplete}
                disabled={isProcessing}
                className="group relative bg-[#153D3D] text-white pl-10 pr-8 py-5 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] flex items-center gap-4 overflow-hidden shadow-[0_24px_48px_-12px_rgba(21,61,61,0.25)] hover:shadow-[0_32px_64px_-16px_rgba(21,61,61,0.4)] hover:-translate-y-1 transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <span className="relative z-10">{isProcessing ? 'Analyzing Clause Matches...' : 'Run Audit Scan'}</span>
                <ChevronRight size={20} strokeWidth={3} className="relative z-10 group-hover:translate-x-2 transition-transform duration-500" />
                
                {/* Glamour Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                <div className="absolute inset-0 bg-[#1C4D4D] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
        </motion.div>
      )}
    </div>
  );
};

const MethodBtn = ({ icon, label, active, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-3 transition-all duration-500
            ${active ? 'bg-[#153D3D] text-white shadow-xl shadow-[#153D3D]/20' : 'text-[#153D3D]/40 hover:text-[#153D3D] hover:bg-[#153D3D]/5'}
        `}
    >
        {icon}
        <span>{label}</span>
    </button>
);
