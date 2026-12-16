import React from 'react';
import { ClaimData, DocumentItem } from '../types';
import { FileText, ChevronRight, User, Shield, Calendar, Edit2 } from 'lucide-react';

interface ReviewViewProps {
  documents: DocumentItem[];
  claimData: ClaimData;
  onSubmit: () => void;
  isActive: boolean;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ documents, claimData, onSubmit, isActive }) => {
  if (!isActive) return null;

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* 1. Patient & Policy Card */}
      <div className="bg-white border border-[#E6E6E6] rounded-xl p-4 flex items-start justify-between">
          <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FAF7F2] flex items-center justify-center text-[#153D3D]/60">
                  <User size={18} />
              </div>
              <div>
                  <p className="text-sm font-bold text-[#153D3D]">{claimData.patientName}</p>
                  <p className="text-xs text-[#153D3D]/50">Policy #{claimData.policyNumber}</p>
              </div>
          </div>
          <button className="text-[#153D3D]/30 hover:text-[#153D3D] transition-colors">
              <Edit2 size={16} />
          </button>
      </div>

      {/* 2. Documents Card */}
      <div className="bg-white border border-[#E6E6E6] rounded-xl p-4 flex items-start justify-between">
          <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FAF7F2] flex items-center justify-center text-[#153D3D]/60">
                  <FileText size={18} />
              </div>
              <div>
                  <p className="text-sm font-bold text-[#153D3D]">{documents.length} Documents Attached</p>
                  <div className="flex gap-2 mt-1">
                      {documents.slice(0, 3).map((d, i) => (
                          <span key={i} className="text-[10px] bg-[#FAF7F2] px-1.5 py-0.5 rounded text-[#153D3D]/60 truncate max-w-[80px]">
                              {d.name}
                          </span>
                      ))}
                      {documents.length > 3 && <span className="text-[10px] text-[#153D3D]/40">+{documents.length - 3}</span>}
                  </div>
              </div>
          </div>
          <button className="text-[#153D3D]/30 hover:text-[#153D3D] transition-colors">
              <Edit2 size={16} />
          </button>
      </div>

      {/* 3. Consent */}
      <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#153D3D]/5">
         <label className="flex gap-3 cursor-pointer group items-start">
            <div className="relative mt-0.5">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className="w-4 h-4 border-2 border-[#153D3D]/20 rounded peer-checked:bg-[#153D3D] peer-checked:border-[#153D3D] transition-colors"></div>
                <svg className="absolute w-2.5 h-2.5 text-white left-0.5 top-0.5 opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
             </div>
             <span className="text-xs text-[#153D3D]/60 leading-relaxed group-hover:text-[#153D3D] transition-colors">
                 I certify that the information is accurate. False claims may result in policy termination.
             </span>
         </label>
      </div>

      {/* Submit */}
      <div className="flex justify-end pt-2">
          <button 
            onClick={onSubmit}
            className="w-full sm:w-auto bg-[#153D3D] text-white px-8 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#0E2A2A] transition-colors shadow-xl shadow-[#153D3D]/10"
          >
            Submit Claim
            <ChevronRight size={16} />
          </button>
      </div>

    </div>
  );
};