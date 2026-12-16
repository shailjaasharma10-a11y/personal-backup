
import React, { useCallback, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onFilesAdded: (files: File[]) => void;
  isProcessing: boolean;
  variant: 'hero' | 'compact' | 'card';
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFilesAdded, isProcessing, variant }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(Array.from(e.dataTransfer.files));
    }
  }, [onFilesAdded]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(Array.from(e.target.files));
      e.target.value = '';
    }
  }, [onFilesAdded]);

  // Card variant (Small box in grid) - further compacted to 120px
  if (variant === 'card') {
    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
                relative group cursor-pointer rounded-2xl border border-dashed transition-all duration-300
                h-[120px] flex flex-col items-center justify-center gap-2
                ${isDragging 
                    ? 'border-[#153D3D] bg-[#153D3D]/5' 
                    : 'border-[#153D3D]/20 hover:border-[#153D3D]/40 hover:bg-[#153D3D]/5'
                }
            `}
        >
             <input
                type="file"
                multiple
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                onChange={handleFileSelect}
                disabled={isProcessing}
                accept="image/*,text/*,.pdf" 
            />
            <div className="w-8 h-8 rounded-full border border-[#153D3D]/20 flex items-center justify-center text-[#153D3D]/40 group-hover:border-[#153D3D]/50 group-hover:text-[#153D3D] transition-colors">
                <UploadCloud size={16} />
            </div>
            <span className="text-[10px] font-medium text-[#153D3D]/40 group-hover:text-[#153D3D]/60">Add more files</span>
        </div>
    )
  }

  const isHero = variant === 'hero';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative overflow-hidden group transition-all duration-300 ease-out cursor-pointer
        rounded-2xl border border-dashed
        ${isHero 
            ? (isDragging ? 'border-[#153D3D] bg-[#153D3D]/5' : 'border-[#153D3D]/20 hover:border-[#153D3D]/40 hover:bg-[#153D3D]/5')
            : (isDragging ? 'border-[#153D3D] bg-[#153D3D]/5' : 'border-zinc-300 hover:border-[#153D3D] hover:bg-zinc-50')
        }
        /* Compacted Heights: 240px for Hero, 120px for Standard */
        ${isHero ? 'h-[240px] flex items-center justify-center' : 'h-[120px] flex items-center justify-center'}
      `}
    >
      <input
        type="file"
        multiple
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        onChange={handleFileSelect}
        disabled={isProcessing}
        accept="image/*,text/*,.pdf" 
      />
      
      {/* Background Pulse Effect on Drag */}
      {isDragging && (
          <div className="absolute inset-0 animate-pulse-glow pointer-events-none bg-[#153D3D]/5"></div>
      )}

      <div className={`flex flex-col items-center gap-4 pointer-events-none transition-transform duration-300 ${isDragging ? 'scale-105' : 'scale-100'}`}>
        <div className={`
          rounded-full flex items-center justify-center transition-all duration-300
          ${isHero 
             ? 'w-14 h-14 border border-[#153D3D]/20 text-[#153D3D]' 
             : 'w-10 h-10 bg-[#153D3D]/5 text-[#153D3D]'
          }
          ${isDragging && isHero ? 'border-[#153D3D] text-[#153D3D]' : ''}
        `}>
          {isProcessing ? (
            <Loader2 className={`${isHero ? 'w-6 h-6' : 'w-5 h-5'} animate-spin`} />
          ) : (
            <UploadCloud className={`${isHero ? 'w-6 h-6' : 'w-5 h-5'}`} />
          )}
        </div>
        
        <div className="text-center px-4">
          <h3 className={`font-medium mb-1 ${isHero ? 'text-xl text-[#153D3D]' : 'text-sm text-[#153D3D]'}`}>
             {isDragging ? "Drop files here" : "Upload Documents"}
          </h3>
          <p className={`text-[#153D3D]/40 ${isHero ? 'text-sm' : 'text-[10px]'}`}>
             {isHero ? "Drop PDF files or Photos" : "Drag & drop or click"}
          </p>
          
          {isHero && !isDragging && (
             <div className="mt-6">
                <span className="px-3 py-1.5 rounded-full border border-[#153D3D]/20 text-[10px] font-bold text-[#153D3D]/40 uppercase tracking-wide">
                    Accepting Multiple Files
                </span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
