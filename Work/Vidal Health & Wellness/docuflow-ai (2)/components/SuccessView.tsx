
import React from 'react';
import { Check, ArrowRight, FileText } from 'lucide-react';

export const SuccessView: React.FC = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center animate-scale-in text-center p-8 bg-white rounded-[2rem] border border-[#153D3D]/5 shadow-xl">
      
      <div className="relative mb-10">
        <div className="w-28 h-28 bg-[#153D3D] rounded-full flex items-center justify-center shadow-2xl z-10 relative">
            <Check size={48} className="text-white" strokeWidth={3} />
        </div>
        <div className="absolute inset-0 bg-[#153D3D]/10 rounded-full animate-ping"></div>
        <div className="absolute inset-0 bg-[#153D3D]/5 rounded-full animate-ping delay-200"></div>
      </div>

      <h1 className="text-4xl font-bold text-[#153D3D] mb-4 tracking-tight">Claim Submitted Successfully</h1>
      <p className="text-[#153D3D]/60 text-lg max-w-md mx-auto mb-10 leading-relaxed">
        Your claim has been received and is now under final review. We've sent a confirmation to <span className="font-semibold text-[#153D3D]">shailja@accenture.com</span>.
      </p>

      <div className="bg-[#FAF7F2] px-6 py-4 rounded-2xl border border-[#153D3D]/10 mb-10 flex items-center gap-4">
          <div className="p-2 bg-white rounded-lg border border-[#153D3D]/10">
              <FileText className="text-[#153D3D]/40" size={20} />
          </div>
          <div className="text-left">
              <p className="text-xs font-bold text-[#153D3D]/40 uppercase">Claim ID</p>
              <p className="text-lg font-bold text-[#153D3D] tracking-wide font-mono">#CLM-2024-8821</p>
          </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
        <button className="px-6 py-4 bg-[#153D3D] text-white rounded-xl font-bold text-sm hover:bg-[#1C4D4D] hover:shadow-lg transition-all">
            Track Status
        </button>
        <button className="px-6 py-4 bg-white border border-[#153D3D]/10 text-[#153D3D] rounded-xl font-bold text-sm hover:bg-[#FAF7F2] transition-colors flex items-center justify-center gap-2">
            Back to Home <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
