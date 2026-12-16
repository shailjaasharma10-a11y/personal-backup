
import React, { useState } from 'react';
import { ClaimData, JourneyMode, AdjudicationItem } from '../types';
import { Check, X, Info, ArrowRight, HelpCircle, ChevronRight, Sparkles, AlertCircle, ShieldCheck, Send, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PolicyMappingViewProps {
  claimData: ClaimData;
  onContinue: () => void;
  isActive: boolean;
  mode: JourneyMode;
  onExplainItem?: (item: AdjudicationItem) => void;
}

export const PolicyMappingView: React.FC<PolicyMappingViewProps> = ({ claimData, onContinue, isActive, mode, onExplainItem }) => {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  if (!isActive) return null;

  const deductions = claimData.totalClaimed - claimData.approvedAmount;

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in">
      
      {/* Top Reassurance Bar */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex items-start gap-4">
          <ShieldCheck className="text-blue-600 shrink-0 mt-0.5" size={20} />
          <div>
              <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-1">We're helping you check this</h3>
              <p className="text-xs text-blue-800 leading-relaxed font-medium">
                  We've matched your records to your insurance plan. Click <strong>'Explain'</strong> to see why some costs might not be covered.
              </p>
          </div>
      </div>

      {/* Summary Header */}
      <div className="bg-white rounded-[2.5rem] p-10 border border-[#153D3D]/5 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="text-center md:text-left">
                  <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-[0.2em] mb-2">Claim Summary</p>
                  <h3 className="text-3xl font-light text-[#153D3D] tracking-tight">
                    Insurance Pays: <span className="font-bold">₹{claimData.approvedAmount.toLocaleString('en-IN')}</span>
                  </h3>
              </div>
              <div className="flex items-center gap-10">
                  <div className="text-center">
                      <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-widest mb-1">Total Bills</p>
                      <p className="text-xl font-bold text-[#153D3D]/40">₹{claimData.totalClaimed.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-center">
                      <p className="text-[10px] font-bold text-red-500/60 uppercase tracking-widest mb-1">What You Pay</p>
                      <p className="text-xl font-bold text-red-500">₹{deductions.toLocaleString('en-IN')}</p>
                  </div>
              </div>
          </div>
      </div>

      {/* Line Items */}
      <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
              <h4 className="text-xs font-bold text-[#153D3D]/40 uppercase tracking-widest">Detailed Breakdown</h4>
              <div className="flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-green-500"></span>
                 <span className="text-[10px] font-bold text-[#153D3D]/40 uppercase tracking-tighter">Verified</span>
              </div>
          </div>

          <div className="flex flex-col gap-4">
              {claimData.lineItems.map((item) => {
                  const isSelected = selectedItem === item.id;
                  const hasGap = item.claimedAmount > item.admissibleAmount;
                  
                  return (
                      <div 
                        key={item.id}
                        className={`group border transition-all duration-300 rounded-2xl bg-white overflow-hidden ${
                            isSelected ? 'border-[#153D3D] shadow-xl' : 'border-[#153D3D]/10 hover:border-[#153D3D]/20'
                        }`}
                      >
                          <div 
                            className="p-6 flex items-center justify-between"
                          >
                              <div className="flex items-center gap-5">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                      item.status === 'COVERED' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                  }`}>
                                      {item.status === 'COVERED' ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}
                                  </div>
                                  <div>
                                      <p className="text-sm font-bold text-[#153D3D]">{item.description}</p>
                                      <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-widest mt-0.5">{item.category}</p>
                                  </div>
                              </div>
                              
                              <div className="flex items-center gap-6">
                                  <div className="text-right">
                                      <p className="text-sm font-bold text-[#153D3D]">₹{item.admissibleAmount.toLocaleString('en-IN')}</p>
                                      {hasGap && <p className="text-[9px] font-bold text-red-400 mt-0.5">Extra: ₹{(item.claimedAmount - item.admissibleAmount).toLocaleString()}</p>}
                                  </div>
                                  <button 
                                    onClick={() => onExplainItem?.(item)}
                                    className="px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-widest bg-[#153D3D]/5 text-[#153D3D]/40 border-transparent hover:bg-[#153D3D] hover:text-white transition-all"
                                  >
                                      Explain
                                  </button>
                              </div>
                          </div>
                      </div>
                  );
              })}
          </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col md:flex-row items-center justify-between pt-10 border-t border-[#153D3D]/5 mt-4 gap-6">
          <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <ShieldCheck size={16} />
              </div>
              <p className="text-[10px] font-bold text-[#153D3D]/40 uppercase tracking-widest leading-relaxed max-w-[240px]">
                  Final payment depends on the original physical bills.
              </p>
          </div>
          <button 
            onClick={onContinue}
            className="group bg-[#153D3D] text-white pl-12 pr-8 py-5 rounded-2xl font-bold text-sm flex items-center gap-4 shadow-2xl shadow-[#153D3D]/20 hover:-translate-y-1 transition-all"
          >
            Everything looks correct
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
      </div>
    </div>
  );
};
