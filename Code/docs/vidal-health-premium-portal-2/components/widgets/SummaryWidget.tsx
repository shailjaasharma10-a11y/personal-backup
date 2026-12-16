import React, { useEffect, useState } from 'react';
import { ExtractedData } from '../../types';

interface Props {
  isActive: boolean;
  data: ExtractedData;
  onConfirm: () => void;
  isCompleted: boolean;
}

const SummaryWidget: React.FC<Props> = ({ isActive, data, onConfirm, isCompleted }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isActive && progress < 100) {
      const timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            onConfirm();
            return 100;
          }
          return prev + 2;
        });
      }, 30); // 1.5s total approx
      return () => clearInterval(timer);
    }
  }, [isActive, onConfirm]);

  if (isCompleted) return null;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-soft animate-slide-up flex flex-col items-center justify-center text-center">
      <div className="relative w-24 h-24 mb-6">
        <svg className="w-full h-full transform -rotate-90">
           <circle cx="48" cy="48" r="40" stroke="#f3f4f6" strokeWidth="8" fill="none" />
           <circle 
              cx="48" cy="48" r="40" 
              stroke="#00B894" strokeWidth="8" fill="none" 
              strokeDasharray="251.2" 
              strokeDashoffset={251.2 - (251.2 * progress / 100)}
              className="transition-all duration-100 ease-linear"
           />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-bold text-lg text-medical">
           {progress}%
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-neutral-800 mb-2">Processing Claim...</h3>
      <p className="text-neutral-500">Securely transmitting your data to Vidal Health servers.</p>
    </div>
  );
};

export default SummaryWidget;