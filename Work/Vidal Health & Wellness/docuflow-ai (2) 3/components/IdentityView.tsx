import React from 'react';
import { Check } from 'lucide-react';

interface IdentityViewProps {
  onConfirm: () => void;
}

export const IdentityView: React.FC<IdentityViewProps> = ({ onConfirm }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-slide-up">
      <h2 className="text-3xl font-semibold text-slate-900 mb-8">Confirm Identity</h2>
      
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 w-full max-w-md flex flex-col items-center text-center">
         <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full p-1 border-2 border-slate-100">
                <img 
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
                    alt="User" 
                    className="w-full h-full rounded-full bg-slate-50" 
                />
            </div>
            <div className="absolute bottom-1 right-1 bg-black text-white p-1 rounded-full border-2 border-white">
                <Check size={12} strokeWidth={4} />
            </div>
         </div>
         
         <h3 className="text-2xl font-bold text-slate-900 mb-1">Shailja Sharma</h3>
         <div className="px-4 py-1.5 bg-slate-50 rounded-full text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Policy #88219-X
         </div>
      </div>

      <div className="mt-8 space-y-4 text-center">
         <button 
            onClick={onConfirm}
            className="group flex items-center gap-2 bg-[#0F111A] text-white pl-8 pr-6 py-4 rounded-2xl font-medium text-sm hover:scale-105 transition-all shadow-xl shadow-slate-200"
         >
            Confirm & Start Claim
            <svg className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
         </button>
         
         <button className="text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors">
            Not you? Switch account
         </button>
      </div>
    </div>
  );
};