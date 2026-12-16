
import React, { useRef, useMemo, useState, useEffect } from 'react';
import { FileData } from '../../types';

interface Props {
  isActive: boolean;
  files: FileData[];
  onUpload: (files: FileData[]) => void;
  isCompleted: boolean;
  onContinue: () => void; // Explicit continue handler
}

const REQUIRED_DOCS = [
  { id: 'discharge', label: 'Discharge Summary', keywords: ['discharge', 'summary', 'report'], desc: 'Issued by hospital' },
  { id: 'bill', label: 'Medical Bills', keywords: ['bill', 'invoice'], desc: 'Detailed charges' },
  { id: 'receipt', label: 'Payment Receipts', keywords: ['payment', 'paid', 'receipt', 'cheque'], desc: 'Proof of payment' }
];

const UploadWidget: React.FC<Props> = ({ isActive, files, onUpload, isCompleted, onContinue }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'computer' | 'phone' | 'camera'>('computer');
  const [showMissingModal, setShowMissingModal] = useState(false);
  const [processingFileIds, setProcessingFileIds] = useState<Set<string>>(new Set());

  // 1. Persistent Document Tracking & 3. Auto-categorization
  const slots = useMemo(() => {
    return REQUIRED_DOCS.map(doc => {
      // Find latest file matching this type
      const file = files.find(f => f.docType === doc.id);
      return { ...doc, file, isUploaded: !!file };
    });
  }, [files]);

  const uploadedCount = slots.filter(s => s.isUploaded).length;
  const missingCount = 3 - uploadedCount;

  // 4. Quality Validation Simulation
  useEffect(() => {
    files.forEach(file => {
      if (file.status === 'uploading' && !processingFileIds.has(file.id)) {
        setProcessingFileIds(prev => new Set(prev).add(file.id));
        
        // Simulate Scan
        setTimeout(() => {
          const updatedFiles = files.map(f => {
            if (f.id === file.id) {
               // Add fake smart validation logic
               let vStatus: FileData['validationStatus'] = 'valid';
               let vMsg = '✓ Document is clear and readable';
               
               if (f.docType === 'bill' && Math.random() > 0.7) {
                 vStatus = 'warning';
                 vMsg = '⚠️ Bill date doesn\'t match admission date';
               }

               return { ...f, status: 'complete' as const, validationStatus: vStatus, validationMessage: vMsg };
            }
            return f;
          });
          onUpload(updatedFiles);
        }, 2000);
      }
    });
  }, [files, processingFileIds, onUpload]);

  // Compact View
  if (isCompleted) {
    return (
       <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-200 flex items-center justify-between opacity-70 hover:opacity-100 transition-opacity cursor-pointer group">
          <div className="flex items-center gap-3">
             <div className="bg-green-100 text-green-600 w-10 h-10 rounded-lg flex items-center justify-center text-xl">✓</div>
             <div>
                <span className="font-bold text-sm text-neutral-800 group-hover:text-medical transition-colors">{files.length} documents uploaded</span>
                <div className="text-xs text-neutral-500 flex gap-2">
                   {slots.map(s => s.isUploaded && <span key={s.id}>• {s.label}</span>)}
                </div>
             </div>
          </div>
          <button className="text-xs text-medical font-bold uppercase tracking-wide bg-medical/10 px-3 py-1 rounded-full">Edit</button>
       </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: FileData[] = Array.from(e.target.files).map((f: File) => {
        let detectedType: NonNullable<FileData['docType']> = 'other';
        const lowerName = f.name.toLowerCase();
        
        // Auto-categorization Logic
        if (lowerName.includes('discharge')) detectedType = 'discharge';
        else if (lowerName.includes('bill')) detectedType = 'bill';
        else if (lowerName.includes('receipt') || lowerName.includes('cheque')) detectedType = 'receipt';
        else {
           // Fallback: Assign to first empty required slot
           const emptySlot = slots.find(s => !s.isUploaded);
           if (emptySlot) detectedType = emptySlot.id as any;
        }

        return {
          id: Math.random().toString(36).substr(2, 9),
          name: f.name,
          size: (f.size / 1024 / 1024).toFixed(2) + ' MB',
          type: f.type,
          status: 'uploading', // Trigger 'scanning' in effect
          docType: detectedType
        };
      });
      onUpload([...files, ...newFiles]);
    }
  };

  const handleContinueClick = () => {
     if (missingCount > 0) {
        setShowMissingModal(true);
     } else {
        onContinue();
     }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-soft animate-slide-up transition-all duration-500 relative ${!isActive ? 'opacity-50 blur-[1px] pointer-events-none' : ''}`}>
      
      {/* 2. Missing Documents Modal */}
      {showMissingModal && (
         <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-8 animate-fade-in text-center">
            <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center text-3xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold text-neutral-800 mb-2">Missing Documents</h3>
            <p className="text-sm text-neutral-600 mb-6 max-w-sm">
               Submitting without <strong>{slots.find(s => !s.isUploaded)?.label}</strong> may:
            </p>
            <ul className="text-left text-sm text-neutral-600 space-y-2 mb-8 bg-neutral-50 p-4 rounded-xl border border-neutral-100 w-full max-w-xs mx-auto">
               <li className="flex items-center gap-2"><span>📉</span> Lower approval chance to 75%</li>
               <li className="flex items-center gap-2"><span>⏱️</span> Delay processing by 3-5 days</li>
               <li className="flex items-center gap-2"><span>👀</span> Require manual review</li>
            </ul>
            <div className="flex gap-3 w-full">
               <button onClick={() => setShowMissingModal(false)} className="flex-1 py-3 border border-neutral-200 rounded-xl font-bold text-neutral-600 hover:bg-neutral-50">← Upload now</button>
               <button onClick={onContinue} className="flex-1 py-3 bg-neutral-800 text-white rounded-xl font-bold hover:bg-neutral-900">Proceed anyway →</button>
            </div>
         </div>
      )}

      {/* Header */}
      <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
         <div>
            <h3 className="text-lg font-bold text-neutral-800">Upload Documents</h3>
            <p className="text-sm text-neutral-500">Securely upload your claim proofs</p>
         </div>
         <div className="text-right">
             <span className={`text-xs font-bold px-3 py-1 rounded-full ${uploadedCount === 3 ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-600'}`}>
                {uploadedCount}/3 Required
             </span>
         </div>
      </div>
      
      <div className="p-6 space-y-6">
         
         {/* 1. Persistent Slots Grid */}
         <div className="grid grid-cols-1 gap-3">
            {slots.map((slot) => (
              <div 
                 key={slot.id} 
                 className={`
                    relative p-4 rounded-xl border-2 transition-all duration-300
                    ${slot.isUploaded 
                       ? 'border-green-100 bg-green-50/30' 
                       : 'border-dashed border-neutral-200 bg-neutral-50 hover:border-medical/30'
                    }
                    ${!slot.isUploaded && uploadedCount > 0 ? 'animate-pulse' : ''} 
                 `}
              >
                 <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                       <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0
                          ${slot.isUploaded ? 'bg-green-100 text-green-600' : 'bg-white border border-neutral-200 text-neutral-300'}
                       `}>
                          {slot.isUploaded ? (slot.file?.docType === 'bill' ? '🧾' : slot.file?.docType === 'discharge' ? '🏥' : '💳') : '📄'}
                       </div>
                       <div>
                          <p className={`text-sm font-bold ${slot.isUploaded ? 'text-green-800' : 'text-neutral-500'}`}>{slot.label}</p>
                          <p className="text-xs text-neutral-400">{slot.desc}</p>
                          
                          {/* 4. Quality Validation Status */}
                          {slot.isUploaded && slot.file && (
                             <div className="mt-1">
                                {slot.file.status === 'uploading' || slot.file.status === 'scanning' ? (
                                   <span className="text-xs text-blue-500 font-medium flex items-center gap-1">
                                      <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                      AI Scanning...
                                   </span>
                                ) : (
                                   <span className={`text-xs font-medium flex items-center gap-1 ${slot.file.validationStatus === 'warning' ? 'text-orange-500' : 'text-green-600'}`}>
                                      {slot.file.validationMessage}
                                   </span>
                                )}
                             </div>
                          )}
                       </div>
                    </div>

                    {slot.isUploaded ? (
                       <button onClick={() => {/* remove logic */}} className="p-2 hover:bg-red-50 text-neutral-400 hover:text-red-500 rounded-lg transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                       </button>
                    ) : (
                       <button 
                         onClick={() => fileInputRef.current?.click()}
                         className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-bold text-neutral-600 hover:border-medical hover:text-medical shadow-sm"
                       >
                          Upload
                       </button>
                    )}
                 </div>
              </div>
            ))}
         </div>

         {/* 5. Alternative Upload Methods */}
         <div className="bg-neutral-50/50 rounded-xl p-1 flex">
            {(['computer', 'phone', 'camera'] as const).map(tab => (
               <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === tab ? 'bg-white text-neutral-800 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
               >
                  {tab === 'computer' && '💻 Computer'}
                  {tab === 'phone' && '📱 Phone'}
                  {tab === 'camera' && '📸 Camera'}
               </button>
            ))}
         </div>

         <div 
           onClick={() => activeTab === 'computer' && fileInputRef.current?.click()}
           className={`
             border-2 border-dashed rounded-xl h-24 flex flex-col items-center justify-center cursor-pointer transition-colors
             ${activeTab === 'computer' ? 'border-medical/30 bg-medical/5 hover:bg-medical/10' : 'border-neutral-200 bg-white'}
           `}
         >
           {activeTab === 'computer' && (
             <>
               <span className="text-2xl mb-1 text-medical">📤</span>
               <span className="text-xs font-bold text-medical">Drop files here to auto-sort</span>
             </>
           )}
           {activeTab === 'phone' && (
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-neutral-800 rounded flex items-center justify-center text-white text-[10px]">QR</div>
                 <div className="text-left">
                    <p className="text-xs font-bold text-neutral-800">Scan to upload</p>
                    <p className="text-[10px] text-neutral-400">Syncs instantly</p>
                 </div>
              </div>
           )}
           {activeTab === 'camera' && (
              <span className="text-xs font-bold text-neutral-600">📸 Camera Access Simulated</span>
           )}
         </div>

         {/* 5. Help Section */}
         <div className="flex justify-between items-center px-2">
            <button className="text-[10px] font-bold text-neutral-400 hover:text-medical flex items-center gap-1">
               <span>📧</span> Email instead
            </button>
             <button className="text-[10px] font-bold text-neutral-400 hover:text-medical flex items-center gap-1">
               <span>💬</span> Talk to support
            </button>
         </div>

         {/* 6. Smart Continue Button */}
         <button 
           onClick={handleContinueClick}
           disabled={uploadedCount === 0}
           className={`
             w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all
             ${uploadedCount === 0 
                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed shadow-none' 
                : uploadedCount < 3 
                   ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-200' 
                   : 'bg-medical text-white hover:bg-teal-600 shadow-medical/30 hover:-translate-y-1'
             }
           `}
         >
            {uploadedCount < 3 && uploadedCount > 0 && <span className="text-xl">⚠️</span>}
            <span>
               {uploadedCount === 0 ? 'Upload to Continue' : uploadedCount < 3 ? 'Continue Anyway' : 'Continue'}
            </span>
            {uploadedCount > 0 && <span>→</span>}
         </button>
         
         <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleFileChange} />
      </div>
    </div>
  );
};

export default UploadWidget;
