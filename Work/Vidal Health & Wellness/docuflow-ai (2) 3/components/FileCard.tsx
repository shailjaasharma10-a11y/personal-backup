
import React from 'react';
import { FileText, CheckCircle2, AlertTriangle, Loader2, Eye, RefreshCw, Focus, Sparkles } from 'lucide-react';
import { DocumentItem, DocumentStatus } from '../types';
import { motion } from 'framer-motion';

interface FileCardProps {
  document: DocumentItem;
  onPreview: (doc: DocumentItem) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ document, onPreview }) => {
  const isError = document.status === DocumentStatus.ERROR;
  const isInvalid = document.isValid === false;
  const isProcessing = document.status === DocumentStatus.PROCESSING;
  const isCompleted = document.status === DocumentStatus.COMPLETED && document.isValid !== false;

  return (
    <motion.div 
        layout
        whileHover={{ y: -6, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onPreview(document)}
        className={`
        relative p-7 rounded-[2.8rem] border transition-all duration-500 animate-scale-in cursor-pointer group overflow-hidden
        ${isInvalid 
            ? 'bg-red-50/40 border-red-200/50 shadow-[0_8px_32px_-8px_rgba(239,68,68,0.1)]' 
            : isError
              ? 'bg-[#C05D4D]/5 border-[#C05D4D]/10'
              : 'bg-white border-[#153D3D]/5 hover:border-[#153D3D]/20 shadow-[0_4px_24px_-4px_rgba(21,61,61,0.03)] hover:shadow-2xl transition-all'
        }
        min-h-[200px] flex flex-col justify-between
    `}>
      {/* Background Subtle Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-[#153D3D]/[0.02] opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      {/* Scanning Laser Animation */}
      {isProcessing && (
          <motion.div 
              initial={{ top: '-100%' }}
              animate={{ top: '200%' }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-20 bg-gradient-to-b from-transparent via-[#153D3D]/5 to-transparent z-10 pointer-events-none"
          >
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#153D3D]/20 shadow-[0_0_15px_rgba(21,61,61,0.1)]"></div>
          </motion.div>
      )}

      <div className="flex justify-between items-start relative z-10">
         <div className={`w-16 h-16 rounded-[1.6rem] flex items-center justify-center border transition-all duration-700 ${
             isInvalid 
                ? 'bg-red-100 text-red-600 border-red-200' 
                : isError
                  ? 'bg-[#C05D4D]/10 text-[#C05D4D] border-[#C05D4D]/10'
                  : 'bg-[#FAF9F6] text-[#153D3D] border-[#153D3D]/5 group-hover:bg-[#153D3D] group-hover:text-white group-hover:shadow-xl group-hover:shadow-[#153D3D]/20'
         }`}>
            {isInvalid ? <AlertTriangle size={28} className="animate-pulse" /> : <FileText size={28} strokeWidth={1.5} />}
         </div>
         
         <div className="flex items-center gap-3">
            {isProcessing && (
                <div className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black uppercase tracking-[0.25em] flex items-center gap-2 border border-blue-100/50 shadow-sm backdrop-blur-md">
                    <Loader2 size={10} className="animate-spin" />
                    AI Indexing
                </div>
            )}
            {isCompleted && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-green-500 rounded-full p-1.5 shadow-lg shadow-green-200">
                    <CheckCircle2 size={14} className="text-white" strokeWidth={4} />
                </motion.div>
            )}
            {isInvalid && (
                <div className="px-4 py-1.5 bg-red-100 text-red-700 rounded-full text-[9px] font-black uppercase tracking-[0.25em] border border-red-200 shadow-sm">
                    Re-upload
                </div>
            )}
            
            <button className="opacity-0 group-hover:opacity-100 transition-all bg-[#153D3D] p-3 rounded-2xl text-white shadow-xl hover:scale-110 active:scale-95">
                <Eye size={18} />
            </button>
         </div>
      </div>

      <div className="mt-8 relative z-10">
        <h4 className={`font-bold text-base truncate mb-1 tracking-tight ${isInvalid ? 'text-red-900' : 'text-[#153D3D]'}`} title={document.name}>
            {document.name}
        </h4>
        
        <div className="flex items-center gap-3">
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isInvalid ? 'text-red-600' : 'text-[#153D3D]/30'}`}>
                {document.analysis?.documentType || 'Awaiting Audit'}
            </span>
            {isCompleted && (
                <div className="flex items-center gap-2 text-[9px] font-black text-green-600/80 uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                    Policy Match
                </div>
            )}
        </div>

        {isInvalid && (
            <div className="mt-5 flex items-center justify-between p-4 bg-white/90 rounded-[1.4rem] border border-red-200/50 shadow-inner">
                <div className="flex items-center gap-3">
                    <AlertTriangle size={16} className="text-red-500 shrink-0" />
                    <p className="text-[10px] text-red-900 font-bold leading-tight uppercase tracking-tight">
                        Quality issue: Legibility failed.
                    </p>
                </div>
                <RefreshCw size={14} className="text-red-400 animate-spin-slow" />
            </div>
        )}
      </div>
    </motion.div>
  );
};
