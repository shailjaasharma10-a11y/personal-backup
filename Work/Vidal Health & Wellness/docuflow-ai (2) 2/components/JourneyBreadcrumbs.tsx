
import React from 'react';
import { FlowStep } from '../types';
import { Check } from 'lucide-react';

interface JourneyBreadcrumbsProps {
  currentStep: FlowStep;
}

const STEPS: { id: FlowStep; label: string }[] = [
  { id: 'UPLOAD', label: 'Upload' },
  { id: 'ANALYSIS', label: 'AI Analysis' },
  { id: 'MAPPING', label: 'Policy Check' },
  { id: 'COVERAGE', label: 'Coverage' },
  { id: 'REVIEW', label: 'Review' },
  { id: 'SUBMITTED', label: 'Done' },
];

export const JourneyBreadcrumbs: React.FC<JourneyBreadcrumbsProps> = ({ currentStep }) => {
  const getCurrentIndex = () => {
    if (currentStep === 'LANDING') return -1;
    return STEPS.findIndex(s => s.id === currentStep);
  };

  const currentIndex = getCurrentIndex();

  if (currentStep === 'LANDING') return null;

  return (
    <div className="w-full mb-8 animate-fade-in">
      <div className="flex items-center justify-between relative px-4">
        {/* Connecting Line Background */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-[#153D3D]/10 -z-10 rounded-full"></div>
        
        {/* Progress Line */}
        <div 
          className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-[#153D3D] -z-10 transition-all duration-700 ease-in-out rounded-full origin-left"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        ></div>

        {STEPS.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;

          return (
            <div key={step.id} className="flex flex-col items-center gap-2 group cursor-default relative">
              <div 
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center border-[3px] transition-all duration-500 z-10 bg-[#FAF7F2]
                  ${isActive 
                    ? 'border-[#153D3D] text-[#153D3D] scale-125 shadow-lg shadow-[#153D3D]/10' 
                    : isCompleted 
                      ? 'border-[#153D3D] bg-[#153D3D] text-white' 
                      : 'border-[#153D3D]/20 text-[#153D3D]/20'
                  }
                `}
              >
                {isCompleted ? (
                  <Check size={14} strokeWidth={3} />
                ) : (
                  <span className="text-[10px] font-bold">{index + 1}</span>
                )}
              </div>
              <span 
                className={`
                  absolute top-10 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider transition-all duration-300
                  ${isActive ? 'text-[#153D3D] translate-y-0 opacity-100' : isCompleted ? 'text-[#153D3D]/80 translate-y-0 opacity-100' : 'text-[#153D3D]/30 translate-y-1 opacity-100'}
                `}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="h-8"></div>
    </div>
  );
};
