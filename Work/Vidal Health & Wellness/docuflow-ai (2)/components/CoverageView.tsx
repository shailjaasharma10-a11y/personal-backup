import React from 'react';
import { ClaimData } from '../types';
import { ArrowRight, ShieldCheck, PieChart } from 'lucide-react';

interface CoverageViewProps {
  claimData: ClaimData;
  onContinue: () => void;
  isActive: boolean;
}

export const CoverageView: React.FC<CoverageViewProps> = ({ claimData, onContinue, isActive }) => {
  if (!isActive) return null;

  const deductions = claimData.totalClaimed - claimData.approvedAmount;

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in">
      
      {/* 1. Big Summary Numbers */}
      <div className="flex items-center justify-between p-6 bg-[#FAF7F2] rounded-2xl border border-[#153D3D]/5">
         <div>
             <p className="text-xs font-bold text-[#153D3D]/50 uppercase tracking-widest mb-1">Policy Covers</p>
             <p className="text-3xl font-light text-[#153D3D] tracking-tighter">
                ₹{claimData.approvedAmount.toLocaleString('en-IN')}
             </p>
             <p className="text-xs text-[#153D3D]/60 mt-1">
                 of the ₹{claimData.totalClaimed.toLocaleString('en-IN')} claimed
             </p>
         </div>
         <div className="text-right">
             <p className="text-xs font-bold text-[#C05D4D] uppercase tracking-widest mb-1">Payable by You</p>
             <p className="text-xl font-bold text-[#C05D4D]">
                ₹{deductions.toLocaleString('en-IN')}
             </p>
         </div>
      </div>

      {/* 2. Breakdowns (Accordion style, simplified open) */}
      <div className="space-y-4">
          <h4 className="text-xs font-bold text-[#153D3D]/40 uppercase tracking-widest">Breakdown</h4>
          
          <div className="bg-white border border-[#E6E6E6] rounded-xl overflow-hidden">
              <div className="p-4 border-b border-[#E6E6E6] flex justify-between items-center">
                  <span className="text-sm font-medium text-[#153D3D]">Room Rent Charges</span>
                  <span className="text-sm font-bold text-[#153D3D]">₹35,000</span>
              </div>
              <div className="p-4 border-b border-[#E6E6E6] flex justify-between items-center bg-[#FAF7F2]/30">
                  <div className="flex flex-col">
                      <span className="text-sm font-medium text-[#153D3D]">Consumables (Gloves, etc)</span>
                      <span className="text-[10px] text-[#153D3D]/50">Non-payable under standard policy</span>
                  </div>
                  <span className="text-sm font-bold text-[#C05D4D] line-through">₹0</span>
              </div>
               <div className="p-4 flex justify-between items-center">
                  <span className="text-sm font-medium text-[#153D3D]">Surgery & Procedures</span>
                  <span className="text-sm font-bold text-[#153D3D]">₹85,000</span>
              </div>
          </div>
      </div>

       {/* Footer */}
       <div className="flex justify-end pt-4 border-t border-[#E6E6E6]">
          <button 
            onClick={onContinue}
            className="bg-[#153D3D] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#0E2A2A] transition-colors"
          >
            Accept & Review
            <ArrowRight size={16} />
          </button>
      </div>
    </div>
  );
};