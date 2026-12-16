import React from 'react';
import { Home, BarChart2, FileText, Settings, Command, PieChart, Layers, UploadCloud, Sparkles, ShieldCheck, FileCheck, CheckCircle2, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlowStep } from '../types';

interface SidebarProps {
  activeStep?: FlowStep;
  furthestStep?: FlowStep;
  onNavigate?: (step: FlowStep) => void;
  onBackToHome?: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const WORKFLOW_STEPS: { id: FlowStep; label: string; icon: any }[] = [
  { id: 'UPLOAD', label: 'Upload Documents', icon: UploadCloud },
  { id: 'ANALYSIS', label: 'AI Extraction', icon: Sparkles },
  { id: 'MAPPING', label: 'Policy Verification', icon: ShieldCheck },
  { id: 'COVERAGE', label: 'Coverage Summary', icon: PieChart },
  { id: 'REVIEW', label: 'Final Review', icon: FileCheck },
];

const STEPS_ORDER: FlowStep[] = ['LANDING', 'UPLOAD', 'ANALYSIS', 'MAPPING', 'COVERAGE', 'REVIEW', 'SUBMITTED'];

export const Sidebar: React.FC<SidebarProps> = ({ activeStep = 'LANDING', furthestStep = 'LANDING', onNavigate, onBackToHome, isCollapsed, onToggleCollapse }) => {
  const isLanding = activeStep === 'LANDING';

  const isStepAccessible = (target: FlowStep) => {
    return STEPS_ORDER.indexOf(target) <= STEPS_ORDER.indexOf(furthestStep as FlowStep);
  };

  const isStepCompleted = (target: FlowStep) => {
    return STEPS_ORDER.indexOf(target) < STEPS_ORDER.indexOf(furthestStep as FlowStep);
  };

  return (
    <motion.aside 
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="hidden lg:flex flex-col h-[calc(100vh-2rem)] fixed left-4 top-4 z-40"
    >
      
      {/* Floating Glass Container */}
      <div className="w-full h-full glass-dock rounded-[2rem] flex flex-col p-6 relative overflow-hidden">
        
        {/* Brand & Toggle */}
        <div className="flex items-center justify-between mb-10 px-2 relative">
           <div 
             className="flex items-center gap-4 cursor-pointer group" 
             onClick={!isLanding ? onBackToHome : undefined}
           >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xl transition-all duration-500 shrink-0 ${!isLanding ? 'bg-white text-[#153D3D] group-hover:bg-[#153D3D] group-hover:text-white' : 'bg-[#153D3D] shadow-[#153D3D]/20'}`}>
                {!isLanding ? <ArrowLeft size={20} strokeWidth={3} /> : <Command size={18} strokeWidth={3} />}
              </div>
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex flex-col"
                  >
                    <span className="font-bold text-[#153D3D] text-lg tracking-tight leading-none">DocuFlow</span>
                    <span className="text-[10px] font-medium text-[#153D3D]/40 uppercase tracking-widest mt-1">Intelligence</span>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>

           {/* Manually placed Toggle Button */}
           <button 
             onClick={onToggleCollapse}
             className="absolute -right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-[#153D3D]/10 flex items-center justify-center text-[#153D3D]/40 hover:text-[#153D3D] hover:shadow-md transition-all z-50"
           >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
           </button>
        </div>
        
        {/* Navigation */}
        <nav className="space-y-1 flex-1 overflow-x-hidden">
          {isLanding ? (
              <>
                <NavItem icon={<Home size={20} />} label="Overview" active isCollapsed={isCollapsed} />
                <NavItem icon={<BarChart2 size={20} />} label="Analysis" isCollapsed={isCollapsed} />
                <NavItem icon={<Layers size={20} />} label="Claims" badge="3" isCollapsed={isCollapsed} />
                <NavItem icon={<FileText size={20} />} label="Documents" isCollapsed={isCollapsed} />
              </>
          ) : (
              <div className="space-y-2 animate-slide-up">
                  <div className="px-4 pb-2">
                    <AnimatePresence>
                      {!isCollapsed && (
                        <motion.p 
                          initial={{ opacity: 0 }} 
                          animate={{ opacity: 1 }} 
                          exit={{ opacity: 0 }}
                          className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-widest"
                        >
                          Claim Workflow
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  {WORKFLOW_STEPS.map((step) => {
                      const isActive = activeStep === step.id;
                      const accessible = isStepAccessible(step.id);
                      const completed = isStepCompleted(step.id);
                      
                      return (
                        <WorkflowNavItem 
                            key={step.id}
                            icon={<step.icon size={20} />}
                            label={step.label}
                            active={isActive}
                            completed={completed}
                            disabled={!accessible}
                            onClick={() => accessible && onNavigate?.(step.id)}
                            isCollapsed={isCollapsed}
                        />
                      );
                  })}
              </div>
          )}
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto space-y-4">
             {/* Storage Section */}
             <div className={`p-4 rounded-2xl bg-[#153D3D]/5 border border-[#153D3D]/5 relative overflow-hidden group cursor-pointer transition-all ${isCollapsed ? 'flex justify-center p-3' : ''}`}>
                <AnimatePresence mode="wait">
                  {!isCollapsed ? (
                    <motion.div 
                      key="full-storage"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                          <PieChart size={40} />
                      </div>
                      <p className="text-xs font-bold text-[#153D3D]/40 uppercase mb-1">Storage</p>
                      <div className="flex items-end gap-1">
                          <span className="text-lg font-bold text-[#153D3D]">75%</span>
                          <span className="text-xs font-medium text-[#153D3D]/60 mb-1">used</span>
                      </div>
                      <div className="w-full h-1 bg-[#153D3D]/10 rounded-full mt-2 overflow-hidden">
                          <div className="h-full w-3/4 bg-[#153D3D] rounded-full"></div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="collapsed-storage"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative w-8 h-8 flex items-center justify-center"
                    >
                      <PieChart size={20} className="text-[#153D3D]/40" />
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#C05D4D] rounded-full border border-white"></div>
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>

             {/* User Profile Section */}
             <div className={`pt-4 border-t border-[#153D3D]/10 flex items-center gap-3 px-2 transition-all ${isCollapsed ? 'justify-center' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden border border-[#153D3D]/10 shadow-sm shrink-0">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="w-full h-full" />
                </div>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="flex flex-col overflow-hidden"
                    >
                        <span className="text-sm font-bold text-[#153D3D] truncate">Shailja Sharma</span>
                        <span className="text-[10px] font-medium text-[#153D3D]/40 truncate">Premium Plan</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                {!isCollapsed && (
                  <button className="ml-auto text-[#153D3D]/40 hover:text-[#153D3D] transition-colors">
                      <Settings size={18} />
                  </button>
                )}
             </div>
        </div>
      </div>
    </motion.aside>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; badge?: string, isCollapsed: boolean }> = ({ icon, label, active, badge, isCollapsed }) => (
  <button 
    title={isCollapsed ? label : ''}
    className={`
    w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative
    ${active 
      ? 'bg-white shadow-[0_2px_12px_-2px_rgba(21,61,61,0.08)] text-[#153D3D]' 
      : 'text-[#153D3D]/50 hover:text-[#153D3D] hover:bg-white/50'
    }
    ${isCollapsed ? 'justify-center px-0' : ''}
  `}>
    <div className={`transition-transform duration-300 group-hover:scale-110 ${active ? 'text-[#153D3D]' : 'text-current'} shrink-0`}>
        {icon}
    </div>
    <AnimatePresence>
      {!isCollapsed && (
        <motion.span 
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          className="text-sm font-semibold tracking-wide whitespace-nowrap"
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
    
    {!isCollapsed && badge && (
        <span className="ml-auto w-5 h-5 bg-[#153D3D] text-white text-[10px] font-bold rounded-full items-center justify-center">
            {badge}
        </span>
    )}
    
    {active && (
        <motion.div 
            layoutId="activeNav"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#153D3D] rounded-r-full"
        />
    )}
  </button>
);

const WorkflowNavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; completed: boolean; disabled: boolean; onClick: () => void, isCollapsed: boolean }> = ({ icon, label, active, completed, disabled, onClick, isCollapsed }) => (
  <button 
    onClick={onClick}
    disabled={disabled}
    title={isCollapsed ? label : ''}
    className={`
      w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative text-left
      ${active 
        ? 'bg-white shadow-[0_2px_12px_-2px_rgba(21,61,61,0.08)] text-[#153D3D]' 
        : disabled
            ? 'text-[#153D3D]/20 cursor-not-allowed'
            : 'text-[#153D3D]/50 hover:text-[#153D3D] hover:bg-white/50'
      }
      ${isCollapsed ? 'justify-center px-0' : ''}
    `}
  >
    <div className={`transition-transform duration-300 group-hover:scale-110 relative shrink-0 ${active ? 'text-[#153D3D]' : 'text-current'}`}>
        {icon}
        {completed && !active && (
            <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                <CheckCircle2 size={10} className="text-green-500 fill-green-50" />
            </div>
        )}
    </div>
    <AnimatePresence>
      {!isCollapsed && (
        <motion.span 
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          className="text-sm font-semibold tracking-wide truncate whitespace-nowrap"
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
    
    {active && (
        <motion.div 
            layoutId="activeNav"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#153D3D] rounded-r-full"
        />
    )}
  </button>
);