import React from 'react';
import { USER_CONTEXT } from '../constants';
import { WidgetType } from '../types';

interface LeftPanelProps {
  isOpen: boolean;
  currentWidget: WidgetType | null;
  uploadedCount: number;
}

const LeftPanel: React.FC<LeftPanelProps> = ({ isOpen, currentWidget, uploadedCount }) => {
  if (!isOpen) return null;

  const steps = [
    { id: 'preflight', label: 'Start', icon: '🚀', status: currentWidget === 'preflight' ? 'active' : (currentWidget ? 'completed' : 'pending') },
    { id: 'upload', label: 'Documents', icon: '📂', status: currentWidget === 'upload' ? 'active' : ((currentWidget !== 'clarification' && currentWidget !== 'preflight') ? 'completed' : 'pending') },
    { id: 'extraction', label: 'Verification', icon: '⚡', status: currentWidget === 'extraction' ? 'active' : ((currentWidget === 'form' || currentWidget === 'summary' || currentWidget === 'success') ? 'completed' : 'pending') },
    { id: 'form', label: 'Details', icon: '📝', status: currentWidget === 'form' ? 'active' : ((currentWidget === 'summary' || currentWidget === 'success') ? 'completed' : 'pending') },
    { id: 'success', label: 'Submit', icon: '✅', status: currentWidget === 'success' ? 'completed' : (currentWidget === 'summary' ? 'active' : 'pending') },
  ];

  return (
    <div className="w-[280px] bg-white border-r border-neutral-200 flex flex-col h-full shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 animate-slide-in-left">
      <div className="p-6 border-b border-neutral-100">
        <h3 className="text-xs uppercase tracking-wider text-neutral-400 font-bold mb-4">Active Policy</h3>
        <div className="bg-gradient-to-br from-medical to-[#009e7f] p-4 rounded-xl text-white shadow-lg shadow-medical/30 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-2">
               <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-lg">🛡️</div>
               <div className="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold uppercase">Active</div>
            </div>
            <div className="text-xs opacity-80 mb-0.5">Health Prime Plus</div>
            <div className="font-bold text-lg mb-4 tracking-tight">{USER_CONTEXT.plan}</div>
            <div className="flex justify-between items-end border-t border-white/20 pt-3">
              <div>
                <div className="text-[10px] opacity-70">Valid till</div>
                <div className="text-xs font-medium">Dec 2025</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] opacity-70">Coverage</div>
                <div className="text-xs font-medium">₹5,00,000</div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-t from-black/10 to-transparent"></div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
        <h3 className="text-xs uppercase tracking-wider text-neutral-400 font-bold mb-6">Claim Journey</h3>
        <div className="relative">
           {/* Vertical Line */}
           <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-neutral-100"></div>

           {steps.map((step, index) => (
             <div key={step.id} className="relative flex items-center mb-8 last:mb-0 group">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all duration-300
                  ${step.status === 'completed' ? 'bg-medical text-white shadow-md shadow-medical/30' : 
                    step.status === 'active' ? 'bg-white border-2 border-medical text-medical ring-4 ring-medical/10 shadow-lg' : 
                    'bg-white border-2 border-neutral-200 text-neutral-300'}
                `}>
                  {step.status === 'completed' ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="text-xs">{step.status === 'active' ? '●' : index + 1}</span>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <div className={`text-sm font-bold transition-colors flex items-center justify-between ${step.status === 'pending' ? 'text-neutral-400' : 'text-neutral-800'}`}>
                    <span>{step.label}</span>
                    {step.status === 'active' && <span className="text-[10px] bg-medical/10 text-medical px-2 py-0.5 rounded-full font-bold animate-pulse">In Progress</span>}
                  </div>
                  {step.id === 'upload' && uploadedCount > 0 && (
                     <div className="text-xs text-medical font-medium mt-1 bg-green-50 inline-block px-2 py-0.5 rounded border border-green-100">
                        📎 {uploadedCount} files
                     </div>
                  )}
                </div>
             </div>
           ))}
        </div>
      </div>

      <div className="p-4 border-t border-neutral-100 bg-neutral-50/50">
        <button className="flex items-center text-sm text-neutral-500 hover:text-neutral-800 transition-colors w-full p-3 rounded-xl hover:bg-white hover:shadow-sm">
           <span className="mr-3 bg-neutral-200 w-6 h-6 rounded-full flex items-center justify-center text-xs">⚙️</span> Settings
        </button>
      </div>
    </div>
  );
};

export default LeftPanel;