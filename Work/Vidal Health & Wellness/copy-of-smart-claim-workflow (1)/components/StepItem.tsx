import React, { useRef } from 'react';
import { Plus, Check } from 'lucide-react';

interface StepItemProps {
  number: number;
  title: string;
  subtitle?: string;
  isActive: boolean;
  isCompleted?: boolean;
  children?: React.ReactNode | ((props: { openFileDialog: () => void }) => React.ReactNode);
  onUpload?: () => void;
  detached?: boolean;
  className?: string;
  onClick?: () => void;
}

export const StepItem: React.FC<StepItemProps> = ({ 
  number, 
  title, 
  subtitle, 
  isActive, 
  isCompleted,
  children,
  onUpload,
  className = '',
  onClick
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (onUpload) {
        onUpload();
      }
    }
  };

  // INACTIVE STATE - Minimal Strip
  if (!isActive) {
    return (
      <div 
        onClick={onClick}
        className={`bg-white rounded-xl px-6 py-4 flex items-center justify-between border border-[#E5E5E5] hover:border-[#153D3D]/20 transition-all duration-300 cursor-pointer group flex-shrink-0 ${className}`}
      >
        <div className="flex items-center gap-5">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${
                isCompleted 
                ? 'bg-[#153D3D] text-white shadow-sm' 
                : 'bg-[#F6F6F6] text-[#153D3D]/30'
            }`}>
                {isCompleted ? <Check size={12} strokeWidth={3} /> : number}
            </div>
            
            <h3 className={`text-[13px] font-medium tracking-wide ${isCompleted ? 'text-[#153D3D]' : 'text-[#153D3D]/40'}`}>
                {title}
            </h3>
        </div>
        {isCompleted && (
          <div className="w-1.5 h-1.5 rounded-full bg-[#153D3D]"></div>
        )}
      </div>
    );
  }

  // ACTIVE STATE - Clean Premium Card
  return (
    <div className={`flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] border border-[#E5E5E5] ${className}`}>
      
      {/* Header Section - Light & Clean */}
      <div className="bg-white px-8 py-5 flex items-center justify-between flex-shrink-0 border-b border-[#153D3D]/5">
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-lg bg-[#153D3D] flex items-center justify-center text-white text-[12px] font-bold shadow-[#153D3D]/20 shadow-lg">
                {number}
             </div>
             <div>
                <h3 className="text-[14px] font-medium text-[#153D3D] tracking-wide">{title}</h3>
                {subtitle && (
                    <p className="text-[10px] text-[#153D3D]/50 font-medium tracking-wider uppercase mt-0.5">{subtitle}</p>
                )}
             </div>
          </div>

          {onUpload && (
            <button 
                onClick={handleUploadClick}
                className="text-[#153D3D] hover:bg-[#F6F6F6] border border-[#153D3D]/10 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 px-4 py-2 rounded-lg"
            >
                <Plus size={12} strokeWidth={2} />
                Upload
            </button>
          )}
          <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileChange} 
          />
      </div>

      {/* Body Section */}
      <div className="flex-1 min-h-0 relative bg-white">
        {typeof children === 'function' 
            ? children({ openFileDialog: handleUploadClick })
            : children
        }
      </div>
    </div>
  );
};