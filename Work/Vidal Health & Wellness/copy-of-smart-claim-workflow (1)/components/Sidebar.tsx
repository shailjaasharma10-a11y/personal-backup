import React, { useState } from 'react';
import { 
  UploadCloud, 
  Map, 
  ShieldCheck, 
  Calculator,
  Send,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Layout,
  Check
} from 'lucide-react';
import { useClaim } from '../context/ClaimContext';

const MENU_ITEMS = [
  { id: '1', label: 'Add Documents', icon: <UploadCloud size={18} strokeWidth={1.5} /> },
  { id: '2', label: 'Policy Mapping', icon: <Map size={18} strokeWidth={1.5} /> },
  { id: '3', label: 'Coverage Decision', icon: <ShieldCheck size={18} strokeWidth={1.5} /> },
  { id: '4', label: 'Estimated Settlement', icon: <Calculator size={18} strokeWidth={1.5} /> },
  { id: '5', label: 'Confirmation & Send', icon: <Send size={18} strokeWidth={1.5} /> },
];

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { currentStep } = useClaim();

  return (
    <div 
      className={`
        relative h-screen flex flex-col justify-between p-4 flex-shrink-0 z-20 bg-white border-r border-gray-100 font-sans transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1.0)]
        ${isCollapsed ? 'w-[80px]' : 'w-[260px]'}
      `}
    >
      <div>
        {/* Header */}
        <div className={`flex items-center mb-8 pt-2 ${isCollapsed ? 'justify-center flex-col gap-4' : 'justify-between px-2'}`}>
             {isCollapsed ? (
               <div className="w-10 h-10 rounded-xl bg-[#153D3D] flex items-center justify-center shadow-lg shadow-[#153D3D]/20 animate-in zoom-in duration-300">
                 <Layout size={18} className="text-white" strokeWidth={1.5} />
               </div>
             ) : (
               <div className="flex items-center gap-3 animate-in fade-in duration-300">
                   <div className="w-8 h-8 rounded-lg bg-[#F6F6F6] flex items-center justify-center text-[#153D3D]">
                        <Layout size={18} strokeWidth={1.5} />
                   </div>
                   <h2 className="text-[11px] font-bold text-gray-400 tracking-[0.2em] uppercase whitespace-nowrap overflow-hidden">Claim Workflow</h2>
               </div>
             )}

            <button 
                onClick={() => setIsCollapsed(!isCollapsed)}
                className={`
                    p-2 rounded-lg text-gray-300 hover:text-[#153D3D] hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100
                    ${isCollapsed ? 'bg-transparent' : ''}
                `}
                title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
                {isCollapsed ? <PanelLeftOpen size={18} strokeWidth={1.5} /> : <PanelLeftClose size={18} strokeWidth={1.5} />}
            </button>
        </div>

        {/* Navigation List */}
        <div className="space-y-2">
          {MENU_ITEMS.map((item, index) => {
            const stepNum = index + 1;
            const isActive = stepNum === currentStep;
            const isCompleted = stepNum < currentStep;

            return (
              <div 
                  key={item.id} 
                  className={`
                      flex items-center gap-4 px-3 py-3 rounded-xl transition-all cursor-pointer group relative
                      ${isActive 
                          ? 'bg-[#153D3D] text-white shadow-lg shadow-[#153D3D]/20' 
                          : isCompleted 
                            ? 'text-[#153D3D] bg-white'
                            : 'text-gray-400 hover:text-[#153D3D] hover:bg-gray-50'
                      }
                      ${isCollapsed ? 'justify-center px-0 w-12 h-12 mx-auto' : ''}
                  `}
                  title={isCollapsed ? item.label : undefined}
              >
                  <div className={`relative ${isActive ? 'text-white' : isCompleted ? 'text-emerald-500' : 'text-gray-400 group-hover:text-[#153D3D]'}`}>
                      {isCompleted ? <Check size={18} strokeWidth={2.5} /> : item.icon}
                  </div>
                  {!isCollapsed && (
                    <span className={`text-[13px] font-medium tracking-wide whitespace-nowrap overflow-hidden ${isActive ? 'text-white' : isCompleted ? 'text-[#153D3D]' : ''}`}>
                        {item.label}
                    </span>
                  )}
                  
                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                      <div className="absolute left-full ml-4 px-3 py-1.5 bg-[#153D3D] text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 font-bold tracking-wider uppercase shadow-xl">
                          {item.label}
                      </div>
                  )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Section */}
      <div className={`space-y-6 pb-2 ${isCollapsed ? 'items-center flex flex-col' : ''}`}>
        {/* Storage Widget */}
        {!isCollapsed ? (
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 animate-in fade-in duration-500">
               <div className="flex justify-between items-end mb-3">
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Storage</p>
                   <div className="flex items-center gap-1">
                      <span className="text-xl font-bold text-[#153D3D] leading-none">75%</span>
                      <span className="text-[10px] text-gray-400 font-medium">used</span>
                   </div>
               </div>
               <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                   <div className="bg-[#153D3D] w-3/4 h-full rounded-full"></div>
               </div>
          </div>
        ) : (
          <div className="w-full flex justify-center group relative cursor-help">
             <div className="w-1.5 h-10 bg-gray-100 rounded-full overflow-hidden">
                <div className="bg-[#153D3D] w-full h-3/4 rounded-full mt-auto"></div>
             </div>
          </div>
        )}

        {/* Profile Card */}
        <div className={`flex items-center gap-3 pt-2 cursor-pointer hover:opacity-80 transition-opacity ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="relative flex-shrink-0">
                <img 
                    src="https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop" 
                    alt="Profile" 
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-md grayscale-[0.2]"
                />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            {!isCollapsed && (
              <>
                <div className="flex-1 min-w-0 animate-in fade-in duration-300">
                    <h4 className="text-[12px] font-semibold text-[#153D3D] truncate">Arushi Prasad</h4>
                    <p className="text-[9px] text-gray-400 font-medium">Premium Plan</p>
                </div>
                <Settings size={16} className="text-gray-300 hover:text-[#153D3D] transition-colors" />
              </>
            )}
        </div>
      </div>
    </div>
  );
};