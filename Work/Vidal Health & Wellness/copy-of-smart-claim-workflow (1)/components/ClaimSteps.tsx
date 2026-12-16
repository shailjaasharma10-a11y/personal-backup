import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Plus, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Loader2, 
  Check, 
  Sparkles, 
  ShieldCheck,
  XCircle,
  CreditCard,
  Send,
  Banknote,
  HelpCircle,
  Minus,
  Percent,
  User,
  FileCheck,
  FileStack,
  Pencil
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useClaim } from '../context/ClaimContext';

type ItemStatus = 'idle' | 'scanning' | 'ready' | 'error';

interface ChecklistItem {
  id: string;
  label: string;
  status: ItemStatus;
  analysisStep?: string; 
}

const INITIAL_ITEMS: ChecklistItem[] = [
  { id: '1', label: 'Prescriptions', status: 'idle' },
  { id: '2', label: 'Duly Filled Preauth', status: 'idle' },
  { id: '3', label: 'Lab Report', status: 'idle' },
  { id: '4', label: 'Proof of Identity', status: 'idle' },
  { id: '5', label: 'Discharge Summary', status: 'idle' },
  { id: '6', label: 'Insurance ID', status: 'idle' },
  { id: '7', label: 'ID Proof', status: 'idle' },
  { id: '8', label: 'Hospital Bills', status: 'idle' },
];

export const ClaimSteps: React.FC = () => {
  const { sendMessage } = useChat();
  const { currentStep, setCurrentStep } = useClaim();
  
  const [items, setItems] = useState<ChecklistItem[]>(INITIAL_ITEMS);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [analyzingIndex, setAnalyzingIndex] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [fixingItemId, setFixingItemId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Step 2 Animation State
  const [policyStep, setPolicyStep] = useState(0);

  // Step 3 Animation State
  const [coverageStep, setCoverageStep] = useState(0);

  // Step 4 Animation State
  const [settlementStep, setSettlementStep] = useState(0);

  // Step 5 State
  const [isSent, setIsSent] = useState(false);
  
  const issuesCount = items.filter(i => i.status === 'error').length;

  const handleGlobalUpload = () => {
    setUploadStatus('analyzing');
    setProgress(0);
    setItems(prev => prev.map(item => ({ ...item, status: 'idle', analysisStep: undefined })));
    setAnalyzingIndex(0);
  };

  // Step 1: Analysis Sequence
  useEffect(() => {
    if (uploadStatus === 'analyzing' && analyzingIndex >= 0) {
      if (analyzingIndex >= items.length) {
        setUploadStatus('done');
        setAnalyzingIndex(-1);
        return;
      }

      const currentIdx = analyzingIndex;
      const stepDuration = 500; 
      const stepInterval = stepDuration / 3;

      setItems(prev => prev.map((item, idx) => 
        idx === currentIdx ? { ...item, status: 'scanning', analysisStep: 'Identifying...' } : item
      ));

      const timeouts: ReturnType<typeof setTimeout>[] = [];

      timeouts.push(setTimeout(() => {
        setItems(prev => prev.map((item, idx) => 
            idx === currentIdx ? { ...item, analysisStep: 'Extracting...' } : item
        ));
      }, stepInterval));

      timeouts.push(setTimeout(() => {
        setItems(prev => prev.map((item, idx) => 
            idx === currentIdx ? { ...item, analysisStep: 'Verifying...' } : item
        ));
      }, stepInterval * 2));

      timeouts.push(setTimeout(() => {
        setItems(prev => prev.map((item, idx) => {
          if (idx === currentIdx) {
            const errorIds = ['2', '6']; 
            const isError = errorIds.includes(item.id);
            return { ...item, status: isError ? 'error' : 'ready', analysisStep: undefined };
          }
          return item;
        }));

        setAnalyzingIndex(prev => prev + 1);
        setProgress(prev => Math.min(prev + (100 / items.length), 100));

      }, stepDuration));

      return () => timeouts.forEach(clearTimeout);
    }
  }, [analyzingIndex, uploadStatus, items.length]);

  // Step 2: Policy Mapping Sequence
  useEffect(() => {
    if (currentStep === 2) {
      setPolicyStep(0);
      const sequence = [
        { step: 1, delay: 1000 }, 
        { step: 2, delay: 2000 }, 
        { step: 3, delay: 3000 },
      ];
      const timeouts = sequence.map(({ step, delay }) => setTimeout(() => setPolicyStep(step), delay));
      return () => timeouts.forEach(clearTimeout);
    }
  }, [currentStep]);

  // Step 3: Coverage Decision Sequence
  useEffect(() => {
    if (currentStep === 3) {
      setCoverageStep(0);
      const sequence = [
        { step: 1, delay: 800 }, // Show first item
        { step: 2, delay: 1600 }, // Show second
        { step: 3, delay: 2400 }, // Show third
        { step: 4, delay: 3200 }, // Complete
      ];
      const timeouts = sequence.map(({ step, delay }) => setTimeout(() => setCoverageStep(step), delay));
      return () => timeouts.forEach(clearTimeout);
    }
  }, [currentStep]);

  // Step 4: Settlement Sequence
  useEffect(() => {
    if (currentStep === 4) {
      setSettlementStep(0);
      const sequence = [
        { step: 1, delay: 600 }, 
        { step: 2, delay: 1200 }, 
        { step: 3, delay: 1800 }, 
        { step: 4, delay: 2400 },
      ];
      const timeouts = sequence.map(({ step, delay }) => setTimeout(() => setSettlementStep(step), delay));
      return () => timeouts.forEach(clearTimeout);
    }
  }, [currentStep]);

  const onFixClick = (id: string) => {
    setFixingItemId(id);
    fileInputRef.current?.click();
  };

  const handleFixFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && fixingItemId) {
        const id = fixingItemId;
        const stepDuration = 1500;
        const stepInterval = stepDuration / 3;

        setItems(prev => prev.map(item => {
            if (item.id === id) return { ...item, status: 'scanning', analysisStep: 'Uploading...' };
            return item;
        }));

        setTimeout(() => {
            setItems(prev => prev.map(item => {
                if (item.id === id) return { ...item, analysisStep: 'Analyzing...' };
                return item;
            }));
        }, stepInterval);

        setTimeout(() => {
            setItems(prev => prev.map(item => {
                if (item.id === id) return { ...item, analysisStep: 'Verifying...' };
                return item;
            }));
        }, stepInterval * 2);

        setTimeout(() => {
            setItems(prev => prev.map(item => {
                if (item.id === id) return { ...item, status: 'ready', analysisStep: undefined };
                return item;
            }));
            setFixingItemId(null);
        }, stepDuration);
    }
    e.target.value = '';
  };

  const handleSendToFinance = () => {
    setIsSent(true);
  };

  const getAdmissibleTotal = () => {
    if (coverageStep === 0) return 0;
    if (coverageStep === 1) return 24000;
    if (coverageStep === 2) return 79000;
    if (coverageStep >= 3) return 91500;
    return 0;
  };

  // Helper to get animated value for Step 4
  const getSettlementTotal = () => {
    if (settlementStep === 0) return 0;
    if (settlementStep === 1) return 94500;
    if (settlementStep === 2) return 91500; // After 3k deduction
    return 82350; // After co-pay
  };

  return (
    <div className="flex-1 h-screen bg-[#F6F6F6] relative flex flex-col items-center overflow-y-auto overflow-x-hidden font-sans custom-scrollbar">
        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFixFileSelect} />

        <div className="w-full flex flex-col px-12 py-8 max-w-[1200px]">
            
            {/* Header */}
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <div className="flex items-baseline gap-3 mb-1">
                        <h1 className="text-2xl font-semibold text-[#153D3D] tracking-tight">Active Claim</h1>
                        <span className="text-sm font-medium text-gray-400">#CLM-88219</span>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 tracking-[0.2em] uppercase opacity-70">Smart Process Management</p>
                </div>
            </div>

            {/* Workflow Container */}
            <div className="flex flex-col gap-4">
                
                {/* === STEP 1: ADD DOCUMENTS === */}
                {currentStep === 1 ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full bg-white rounded-[2rem] overflow-hidden flex flex-col shadow-[0_20px_40px_-10px_rgba(0,0,0,0.02)] border border-gray-100">
                         {/* Header Section */}
                         <div className="w-full bg-[#153D3D] px-8 py-6 relative overflow-hidden group shrink-0">
                            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl group-hover:bg-white/10 transition-colors duration-1000"></div>
                            <div className="relative z-10 flex justify-between items-center">
                                <div className="flex gap-5 items-center">
                                    <span className="text-4xl font-light text-white/90 tracking-tighter">1</span>
                                    <div>
                                        <h2 className="text-base font-medium text-white mb-1 tracking-wide">Add Documents</h2>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${uploadStatus === 'analyzing' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></div>
                                            <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.15em]">
                                                {uploadStatus === 'analyzing' ? `Analyzing ${analyzingIndex + 1}/${items.length}` : 'Drag and drop records'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                {(uploadStatus === 'idle' || uploadStatus === 'done') && (
                                    <label className="cursor-pointer bg-white/10 backdrop-blur-md hover:bg-white text-white hover:text-[#153D3D] border border-white/20 transition-all px-5 py-2.5 rounded-xl flex items-center gap-2.5 shadow-sm hover:shadow-lg transform duration-300 group/btn">
                                        <Plus size={16} strokeWidth={2} className="group-hover/btn:rotate-90 transition-transform duration-500" />
                                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase">{uploadStatus === 'done' ? 'Add More' : 'Upload Files'}</span>
                                        <input type="file" className="hidden" onChange={handleGlobalUpload} />
                                    </label>
                                )}
                            </div>
                             {uploadStatus === 'analyzing' && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#153D3D]/50">
                                    <div className="h-full bg-emerald-400 transition-all duration-300 ease-out shadow-[0_0_15px_#34D399]" style={{ width: `${progress}%` }}></div>
                                </div>
                             )}
                        </div>
                        <div className="p-8 bg-white flex-1 flex flex-col">
                            <div className="grid grid-cols-2 gap-4">
                                {items.map((item) => (
                                    <div key={item.id} className={`relative rounded-2xl p-4 flex items-center justify-between transition-all duration-500 overflow-hidden border group ${item.status === 'idle' ? 'border-dashed border-gray-100 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-200' : ''} ${item.status === 'scanning' ? 'border-solid border-[#153D3D]/10 bg-white shadow-lg shadow-[#153D3D]/5' : ''} ${item.status === 'ready' ? 'border-solid border-emerald-500/10 bg-emerald-50/10' : ''} ${item.status === 'error' ? 'border-solid border-amber-500/10 bg-amber-50/10' : ''}`}>
                                        <div className="flex items-center gap-4 relative z-10">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${item.status === 'idle' ? 'bg-white border border-gray-100 text-gray-300 group-hover:border-gray-200' : ''} ${item.status === 'scanning' ? 'bg-[#153D3D]/5 text-[#153D3D]' : ''} ${item.status === 'ready' ? 'bg-emerald-100/50 text-emerald-600' : ''} ${item.status === 'error' ? 'bg-amber-100/50 text-amber-500' : ''}`}>
                                                {item.status === 'idle' && <FileText size={18} strokeWidth={1.5} />}
                                                {item.status === 'scanning' && <Loader2 size={18} className="animate-spin" />}
                                                {item.status === 'ready' && <CheckCircle2 size={18} strokeWidth={2} />}
                                                {item.status === 'error' && <AlertCircle size={18} strokeWidth={2} />}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`text-sm font-medium tracking-tight transition-colors ${item.status === 'idle' ? 'text-gray-400 group-hover:text-gray-500' : 'text-[#153D3D]'}`}>{item.label}</span>
                                                <span className="text-[10px] font-medium text-gray-300 uppercase tracking-wider mt-0.5">
                                                    {item.status === 'idle' && 'Pending'}
                                                    {item.status === 'scanning' && <span className="text-[#153D3D]">{item.analysisStep}</span>}
                                                    {item.status === 'ready' && <span className="text-emerald-500">Verified</span>}
                                                    {item.status === 'error' && <span className="text-amber-500">Missing Info</span>}
                                                </span>
                                            </div>
                                        </div>
                                        {item.status === 'error' && (
                                            <button onClick={() => onFixClick(item.id)} className="bg-white border border-amber-200 text-amber-600 hover:bg-amber-50 text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all shadow-sm">Fix</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 pt-6 border-t border-gray-50 flex justify-end items-center gap-4">
                                 {uploadStatus === 'done' ? (
                                    <div className="flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                        {issuesCount > 0 && <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider flex items-center gap-2"><AlertCircle size={12} strokeWidth={2.5} /> {issuesCount} issues found</span>}
                                        <button onClick={() => setCurrentStep(2)} className="bg-[#153D3D] text-white px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-xl shadow-[#153D3D]/10 hover:shadow-2xl hover:translate-y-[-1px] transition-all flex items-center gap-3 group">Process Documents <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></button>
                                    </div>
                                 ) : (
                                    <button disabled className="bg-gray-100 text-gray-400 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-3 cursor-not-allowed">Next Step</button>
                                 )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div onClick={() => setCurrentStep(1)} className="bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer shadow-sm group">
                        <div className="flex items-center gap-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg transition-colors ${currentStep > 1 ? 'bg-[#153D3D] text-white shadow-[#153D3D]/20' : 'bg-gray-100 text-gray-400'}`}>
                                {currentStep > 1 ? <Check size={16} strokeWidth={3} /> : '1'}
                            </div>
                            <div>
                                <h3 className={`text-sm font-medium ${currentStep > 1 ? 'text-gray-700' : 'text-gray-400'}`}>Add Documents</h3>
                                <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">8 Files Processed</p>
                            </div>
                        </div>
                        {currentStep > 1 && (
                            <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#153D3D] uppercase tracking-wider transition-colors">Edit</span>
                        )}
                    </div>
                )}

                {/* === STEP 2: POLICY MAPPING === */}
                {currentStep === 2 ? (
                    <div className="w-full bg-white rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_10px_30px_-10px_rgba(0,0,0,0.02)] animate-in fade-in slide-in-from-bottom-2">
                        {/* Header */}
                        <div className="px-8 py-5 border-b border-gray-50 flex justify-between items-center bg-white">
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-[#153D3D] flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-[#153D3D]/20">2</div>
                                <div>
                                    <h2 className="text-sm font-medium text-[#153D3D] tracking-wide">Policy Mapping</h2>
                                    <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">Automated Verification</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                {policyStep < 3 ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin text-[#153D3D]" />
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Processing...</span>
                                    </>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                                        <Check size={12} strokeWidth={3} /> Verified
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-8 flex gap-10 items-start min-h-[300px]">
                            
                            {/* Left: Document Scanner */}
                            <div className="w-[220px] shrink-0 relative">
                                <div className="bg-[#F8F9FA] rounded-xl border border-gray-100 p-6 flex items-center justify-center relative overflow-hidden group h-[260px]">
                                    {/* Document Representation */}
                                    <div className={`relative w-32 bg-white shadow-sm border border-gray-200 rounded-lg p-4 space-y-3 transition-all duration-700 ${policyStep < 3 ? 'scale-[0.98] blur-[0.5px] opacity-90' : 'scale-100 blur-0 opacity-100'}`}>
                                         <div className="w-8 h-8 rounded-full bg-gray-50 mb-4 border border-gray-100"></div>
                                         <div className="space-y-2">
                                             <div className="w-full h-1.5 bg-gray-100 rounded-full"></div>
                                             <div className="w-3/4 h-1.5 bg-gray-100 rounded-full"></div>
                                         </div>
                                         <div className="space-y-2 pt-2">
                                             <div className="w-full h-1.5 bg-gray-100 rounded-full"></div>
                                             <div className="w-full h-1.5 bg-gray-100 rounded-full"></div>
                                             <div className="w-1/2 h-1.5 bg-gray-100 rounded-full"></div>
                                         </div>
                                    </div>

                                    {/* Scanning Beam */}
                                    {policyStep < 3 && (
                                        <div className="absolute inset-0 z-10 animate-[scan-vertical_2s_cubic-bezier(0.4,0,0.2,1)_infinite] pointer-events-none">
                                            <div className="w-full h-[2px] bg-[#153D3D]/30 shadow-[0_0_20px_rgba(21,61,61,0.3)]"></div>
                                            <div className="w-full h-16 bg-gradient-to-t from-[#153D3D]/10 to-transparent"></div>
                                        </div>
                                    )}

                                    {/* Overlay Text */}
                                    {policyStep < 3 && (
                                        <div className="absolute bottom-6 left-0 right-0 text-center z-20">
                                            <p className="text-[9px] font-bold text-[#153D3D] uppercase tracking-widest animate-pulse">Scanning...</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right: Data Fields */}
                            <div className="flex-1 py-2 space-y-8">
                                
                                {/* Field 1 */}
                                <div className={`transition-all duration-700 transform ${policyStep >= 1 ? 'opacity-100 translate-x-0' : 'opacity-20 translate-x-8'}`}>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <div className={`w-1 h-1 rounded-full ${policyStep >= 1 ? 'bg-[#153D3D]' : 'bg-gray-200'}`}></div>
                                            Patient Name
                                        </span>
                                        <div className="pl-3">
                                            <h3 className="text-xl font-light text-[#153D3D] tracking-wide">Shailja Sharma</h3>
                                            <p className="text-[10px] text-gray-400 font-medium tracking-wide mt-1">UHID: 8821-9921 • HDFC Ergo Optima</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Field 2 */}
                                <div className={`transition-all duration-700 delay-100 transform ${policyStep >= 2 ? 'opacity-100 translate-x-0' : 'opacity-20 translate-x-8'}`}>
                                     <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <div className={`w-1 h-1 rounded-full ${policyStep >= 2 ? 'bg-[#153D3D]' : 'bg-gray-200'}`}></div>
                                            Diagnosis & Coverage
                                        </span>
                                        <div className="pl-3 flex items-center justify-between pr-8">
                                            <h3 className="text-xl font-light text-[#153D3D] tracking-wide">Acute Appendicitis</h3>
                                            {policyStep >= 2 && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[9px] font-bold uppercase tracking-wider animate-in zoom-in duration-300">
                                                    <ShieldCheck size={10} /> Policy Covered
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Field 3 */}
                                <div className={`transition-all duration-700 delay-200 transform ${policyStep >= 3 ? 'opacity-100 translate-x-0' : 'opacity-20 translate-x-8'}`}>
                                     <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <div className={`w-1 h-1 rounded-full ${policyStep >= 3 ? 'bg-[#153D3D]' : 'bg-gray-200'}`}></div>
                                            Estimated Amount
                                        </span>
                                        <div className="pl-3">
                                            <div className="flex items-baseline gap-3">
                                                <h3 className="text-2xl font-normal text-[#153D3D] tracking-tight">₹ 1,54,200</h3>
                                                {policyStep >= 3 && <span className="text-[10px] text-gray-400 font-medium tracking-wide">100% within sum insured</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Action Footer */}
                        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={() => setCurrentStep(3)} 
                                disabled={policyStep < 3}
                                className={`
                                    flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300
                                    ${policyStep < 3 
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                        : 'bg-[#153D3D] text-white shadow-lg shadow-[#153D3D]/20 hover:shadow-xl hover:translate-y-[-1px]'
                                    }
                                `}
                            >
                                {policyStep < 3 ? 'Scanning Documents...' : 'Confirm & Proceed'}
                                {policyStep >= 3 && <ArrowRight size={14} />}
                            </button>
                        </div>
                    </div>
                ) : currentStep > 2 ? (
                     <div onClick={() => setCurrentStep(2)} className={`bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer shadow-sm group`}>
                        <div className="flex items-center gap-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg transition-colors ${currentStep > 2 ? 'bg-[#153D3D] text-white shadow-[#153D3D]/20' : 'bg-gray-100 text-gray-400'}`}>
                                {currentStep > 2 ? <Check size={16} strokeWidth={3} /> : '2'}
                            </div>
                            <div>
                                <h3 className={`text-sm font-medium ${currentStep > 2 ? 'text-gray-700' : 'text-gray-400'}`}>Policy Mapping</h3>
                                <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">Coverage Verified</p>
                            </div>
                        </div>
                        {currentStep > 2 && (
                            <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#153D3D] uppercase tracking-wider transition-colors">Edit</span>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent shadow-sm opacity-40">
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-sm">2</div>
                            <h3 className="text-sm font-medium text-gray-400">Policy Mapping</h3>
                        </div>
                        <ChevronDown size={18} className="text-gray-300" />
                    </div>
                )}

                {/* === STEP 3: COVERAGE DECISION === */}
                {currentStep === 3 ? (
                     <div className="w-full bg-white rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_10px_30px_-10px_rgba(0,0,0,0.02)] animate-in fade-in slide-in-from-bottom-2">
                        {/* Header */}
                        <div className="px-8 py-5 border-b border-gray-50 flex justify-between items-center bg-white">
                             <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-[#153D3D] flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-[#153D3D]/20">3</div>
                                <div>
                                    <h2 className="text-sm font-medium text-[#153D3D] tracking-wide">Coverage Decision</h2>
                                    <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">AI Adjudication Engine</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                {coverageStep < 4 ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin text-[#153D3D]" />
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Adjudicating...</span>
                                    </>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                                        <Check size={12} strokeWidth={3} /> Complete
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-8 flex gap-10 items-stretch min-h-[300px]">
                             {/* Left: Summary Panel */}
                             <div className="w-[240px] shrink-0">
                                <div className="bg-[#153D3D] rounded-2xl p-6 text-white h-full flex flex-col justify-between relative overflow-hidden shadow-xl shadow-[#153D3D]/20 transition-all duration-700">
                                    {/* Background effects */}
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>
                                    
                                    <div className="relative z-10">
                                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">Total Admissible</p>
                                        <h3 className="text-3xl font-light tracking-tight tabular-nums transition-all duration-300">
                                            ₹ {getAdmissibleTotal().toLocaleString()}
                                        </h3>
                                        <div className="mt-4 flex items-center gap-2">
                                            <div className="h-1 bg-white/20 w-full rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-emerald-400 transition-all duration-700 ease-out" 
                                                    style={{ width: `${(coverageStep / 4) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative z-10 space-y-3">
                                         <div className="flex justify-between items-center text-[11px] border-b border-white/10 pb-2">
                                            <span className="opacity-70">Claimed</span>
                                            <span className="font-medium">₹ 94,500</span>
                                         </div>
                                         <div className="flex justify-between items-center text-[11px]">
                                            <span className="opacity-70">Deductions</span>
                                            <span className="text-red-300 font-medium opacity-90">
                                                - ₹ {(94500 - getAdmissibleTotal()).toLocaleString()}
                                            </span>
                                         </div>
                                    </div>

                                    <div className="relative z-10 pt-4">
                                        <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 flex items-start gap-3">
                                             <Sparkles size={14} className="text-emerald-300 mt-0.5 shrink-0" />
                                             <p className="text-[10px] leading-relaxed opacity-90">
                                                AI has auto-adjudicated {coverageStep} line items based on policy #HDF-9921.
                                             </p>
                                        </div>
                                    </div>
                                </div>
                             </div>

                             {/* Right: Line Items */}
                             <div className="flex-1 space-y-3">
                                {[
                                    { title: 'Room Rent & Nursing', claimed: 24000, approved: 24000, status: 'approved', icon: <Check size={14} strokeWidth={3} /> },
                                    { title: 'Surgeon & Anesthetist', claimed: 55000, approved: 55000, status: 'approved', icon: <Check size={14} strokeWidth={3} /> },
                                    { title: 'Pharmacy & Consumables', claimed: 15000, approved: 12500, status: 'partial', reason: 'Non-medical consumables excluded', icon: <AlertCircle size={14} /> },
                                    { title: 'Registration Charges', claimed: 500, approved: 0, status: 'rejected', reason: 'Policy Exclusion Clause 4.2', icon: <XCircle size={14} /> }
                                ].map((item, idx) => (
                                    <div 
                                        key={idx}
                                        className={`
                                            relative bg-white border border-gray-100 rounded-xl p-4 transition-all duration-700 transform
                                            ${idx + 1 <= coverageStep ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                                            hover:border-[#153D3D]/20 hover:shadow-sm group
                                        `}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-4">
                                                <div className={`
                                                    w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors
                                                    ${item.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : ''}
                                                    ${item.status === 'partial' ? 'bg-amber-50 text-amber-600' : ''}
                                                    ${item.status === 'rejected' ? 'bg-red-50 text-red-500' : ''}
                                                `}>
                                                    {item.icon}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-medium text-[#153D3D]">{item.title}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] text-gray-400">Claimed: ₹{item.claimed.toLocaleString()}</span>
                                                        {item.status !== 'approved' && (
                                                            <span className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                                                item.status === 'partial' 
                                                                ? 'bg-amber-50 border-amber-100 text-amber-600' 
                                                                : 'bg-red-50 border-red-100 text-red-600'
                                                            }`}>
                                                                {item.reason}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-[#153D3D]">₹ {item.approved.toLocaleString()}</p>
                                                {item.status !== 'approved' && (
                                                    <button 
                                                        onClick={() => sendMessage(`Why was the ${item.title} item (${item.reason}) deducted from the claim?`)}
                                                        className="flex items-center gap-1 text-[10px] font-bold text-[#153D3D] opacity-0 group-hover:opacity-100 transition-opacity mt-1 hover:text-emerald-600"
                                                    >
                                                        <HelpCircle size={10} /> Why was this deducted?
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>

                        {/* Footer */}
                        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={() => setCurrentStep(4)} 
                                disabled={coverageStep < 4}
                                className={`
                                    flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300
                                    ${coverageStep < 4 
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                        : 'bg-[#153D3D] text-white shadow-lg shadow-[#153D3D]/20 hover:shadow-xl hover:translate-y-[-1px]'
                                    }
                                `}
                            >
                                {coverageStep < 4 ? 'Adjudicating...' : 'Proceed to Settlement'}
                                {coverageStep >= 4 && <ArrowRight size={14} />}
                            </button>
                        </div>
                     </div>
                ) : currentStep > 3 ? (
                    <div onClick={() => setCurrentStep(3)} className={`bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer shadow-sm group`}>
                         <div className="flex items-center gap-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg transition-colors ${currentStep > 3 ? 'bg-[#153D3D] text-white shadow-[#153D3D]/20' : 'bg-gray-100 text-gray-400'}`}>
                                {currentStep > 3 ? <Check size={16} strokeWidth={3} /> : '3'}
                            </div>
                            <div>
                                <h3 className={`text-sm font-medium ${currentStep > 3 ? 'text-gray-700' : 'text-gray-400'}`}>Coverage Decision</h3>
                                <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">Adjudication Complete</p>
                            </div>
                        </div>
                        {currentStep > 3 && (
                            <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#153D3D] uppercase tracking-wider transition-colors">Edit</span>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent shadow-sm opacity-40">
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-sm">3</div>
                            <h3 className="text-sm font-medium text-gray-400">Coverage Decision</h3>
                        </div>
                        <ChevronDown size={18} className="text-gray-300" />
                    </div>
                )}

                {/* === STEP 4: FINAL SETTLEMENT === */}
                {currentStep === 4 ? (
                     <div className="w-full bg-white rounded-[20px] border border-gray-100 overflow-hidden shadow-[0_10px_30px_-10px_rgba(0,0,0,0.02)] animate-in fade-in slide-in-from-bottom-2">
                        <div className="w-full bg-white px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                            <div className="flex gap-5 items-center">
                                <span className="w-10 h-10 rounded-xl bg-[#153D3D] flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-[#153D3D]/20">4</span>
                                <div>
                                    <h2 className="text-sm font-medium text-[#153D3D] tracking-wide">Estimated Settlement</h2>
                                    <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">Calculation & Disbursement</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {settlementStep < 4 ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin text-[#153D3D]" />
                                        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Calculating...</span>
                                    </>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                                        <Check size={12} strokeWidth={3} /> Ready
                                    </span>
                                )}
                            </div>
                        </div>
                        
                        <div className="p-8 flex gap-8 items-stretch min-h-[300px]">
                            {/* Left Panel: The Payout Card */}
                            <div className="w-[280px] shrink-0">
                                <div className={`bg-gradient-to-br from-[#153D3D] to-[#0F2D2D] rounded-2xl p-6 text-white h-full flex flex-col relative overflow-hidden shadow-2xl shadow-[#153D3D]/30 transition-all duration-700 ${settlementStep < 1 ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                                    {/* Background Texture */}
                                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                                    
                                    <div className="relative z-10 flex-1 flex flex-col justify-between">
                                        <div>
                                            <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-2">Net Payable Amount</p>
                                            <h3 className="text-5xl font-extralight tracking-tight tabular-nums transition-all duration-300">
                                                ₹ {getSettlementTotal().toLocaleString()}
                                            </h3>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/10 group cursor-pointer hover:bg-white/10 transition-colors">
                                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                                    <CreditCard size={14} className="text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-[10px] opacity-60 uppercase tracking-wider">Disburse To</p>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-medium">HDFC Bank •••• 1234</p>
                                                        <Pencil size={12} className="text-white/40 group-hover:text-white transition-colors" />
                                                    </div>
                                                </div>
                                            </div>

                                            {settlementStep >= 4 && (
                                                <div className="flex items-center gap-2 text-[#4ADE80] animate-in slide-in-from-bottom-2 fade-in">
                                                    <CheckCircle2 size={14} />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">Authorized</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Stamp Animation */}
                                    {settlementStep >= 4 && (
                                        <div className="absolute -bottom-6 -right-6 opacity-20 rotate-[-15deg] animate-in zoom-in duration-500">
                                            <div className="w-32 h-32 rounded-full border-4 border-white flex items-center justify-center">
                                                <span className="text-xs font-black uppercase tracking-widest">Approved</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Panel: The Ledger */}
                            <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm relative overflow-hidden">
                                {/* Decorative receipt top */}
                                <div className="absolute top-0 left-0 right-0 h-1 bg-[linear-gradient(90deg,transparent_50%,#F6F6F6_50%)] bg-[length:12px_4px]"></div>

                                <div className="space-y-6 pt-2">
                                    
                                    {/* Item 1: Total Claimed */}
                                    <div className={`flex justify-between items-center transition-all duration-500 ${settlementStep >= 1 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                                                <FileText size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Total Claimed Amount</p>
                                                <p className="text-[10px] text-gray-400">Base value from invoice</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-900">₹ 94,500</span>
                                    </div>

                                    {/* Item 2: Non-Medical */}
                                    <div className={`flex justify-between items-center transition-all duration-500 delay-100 group ${settlementStep >= 2 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                                                <Minus size={14} strokeWidth={3} />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700">Non-Medical Expenses</p>
                                                    <p className="text-[10px] text-gray-400">Deduction for non-admissibles</p>
                                                </div>
                                                <button 
                                                    onClick={() => sendMessage("What are Non-Medical Expenses and why are they deducted from my claim?")}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[#153D3D] hover:bg-gray-100 p-1 rounded-full"
                                                    title="Ask Audit Companion"
                                                >
                                                    <HelpCircle size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-red-500">- ₹ 3,000</span>
                                    </div>

                                    {/* Item 3: Co-pay */}
                                    <div className={`flex justify-between items-center transition-all duration-500 delay-200 ${settlementStep >= 3 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                                                <Percent size={14} strokeWidth={3} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Co-Pay Deduction</p>
                                                <p className="text-[10px] text-gray-400">10% on admissible amount</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-amber-500">- ₹ 9,150</span>
                                    </div>
                                    
                                    <div className={`h-px bg-gray-100 w-full transition-all duration-500 ${settlementStep >= 4 ? 'opacity-100' : 'opacity-0'}`}></div>

                                    {/* Final Total */}
                                    <div className={`flex justify-between items-end transition-all duration-500 delay-300 ${settlementStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                                        <div className="flex flex-col gap-1">
                                            <p className="text-[10px] font-medium text-[#153D3D] uppercase tracking-[0.2em]">Estimated Settlement</p>
                                            <p className="text-[10px] text-gray-400">Calculation complete</p>
                                        </div>
                                        <span className="text-3xl font-extralight text-[#153D3D] tracking-tight">₹ 82,350</span>
                                    </div>

                                    {/* Disclaimer */}
                                    <div className={`mt-3 pt-3 border-t border-dashed border-gray-100 transition-all duration-500 delay-500 ${settlementStep >= 4 ? 'opacity-100' : 'opacity-0'}`}>
                                        <p className="text-[9px] text-gray-400 flex items-center justify-end gap-1.5 opacity-80">
                                            Estimated amount and payable amount can differ
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Footer */}
                        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={() => setCurrentStep(5)} 
                                disabled={settlementStep < 4}
                                className={`
                                    flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300
                                    ${settlementStep < 4 
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                        : 'bg-[#153D3D] text-white shadow-lg shadow-[#153D3D]/20 hover:shadow-xl hover:translate-y-[-1px]'
                                    }
                                `}
                            >
                                {settlementStep < 4 ? 'Calculating...' : 'Proceed to Confirm'}
                                {settlementStep >= 4 && <ArrowRight size={14} />}
                            </button>
                        </div>
                     </div>
                ) : currentStep > 4 ? (
                    <div onClick={() => setCurrentStep(4)} className={`bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent hover:border-gray-200 transition-all cursor-pointer shadow-sm group`}>
                         <div className="flex items-center gap-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg transition-colors ${currentStep > 4 ? 'bg-[#153D3D] text-white shadow-[#153D3D]/20' : 'bg-gray-100 text-gray-400'}`}>
                                {currentStep > 4 ? <Check size={16} strokeWidth={3} /> : '4'}
                            </div>
                            <div>
                                <h3 className={`text-sm font-medium ${currentStep > 4 ? 'text-gray-700' : 'text-gray-400'}`}>Estimated Settlement</h3>
                                <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase mt-0.5">Calculated: ₹ 82,350</p>
                            </div>
                        </div>
                        {currentStep > 4 && (
                            <span className="text-[10px] font-bold text-gray-300 group-hover:text-[#153D3D] uppercase tracking-wider transition-colors">Edit</span>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent shadow-sm opacity-40">
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-sm">4</div>
                            <h3 className="text-sm font-medium text-gray-400">Estimated Settlement</h3>
                        </div>
                        <ChevronDown size={18} className="text-gray-300" />
                    </div>
                )}

                {/* === STEP 5: CONFIRMATION & SEND === */}
                {currentStep === 5 ? (
                     <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full bg-white rounded-[2rem] overflow-hidden flex flex-col shadow-[0_20px_40px_-10px_rgba(0,0,0,0.02)] border border-gray-100">
                        {/* Header */}
                        <div className="w-full bg-[#153D3D] px-6 py-4 flex justify-between items-center relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
                            <div className="flex gap-4 items-center relative z-10">
                                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-bold backdrop-blur-md">5</span>
                                <h2 className="text-lg font-medium text-white tracking-tight">Confirmation</h2>
                            </div>
                        </div>

                        <div className="p-6 bg-white">
                            {!isSent ? (
                                <div className="space-y-6">
                                    
                                    {/* Top Section: Amount & User */}
                                    <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                                        <div>
                                             <p className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.25em] mb-3">Net Settlement Amount</p>
                                             <div className="flex items-center gap-4">
                                                <h3 className="text-6xl font-extralight text-[#153D3D] tracking-tighter">₹ 82,350</h3>
                                                <div className="flex items-center gap-1.5 bg-[#153D3D]/5 border border-[#153D3D]/10 text-[#153D3D] px-3 py-1.5 rounded-full">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#153D3D]"></div>
                                                    <span className="text-[9px] font-bold uppercase tracking-widest">Approved</span>
                                                </div>
                                             </div>
                                        </div>

                                        {/* "Rookie" User Card */}
                                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 flex items-center gap-3 min-w-[200px]">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-gray-100 text-[#153D3D]">
                                                <User size={14} strokeWidth={1.5} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Policy Holder</p>
                                                <div className="flex items-center gap-2 group cursor-pointer">
                                                    <span className="text-xs font-semibold text-[#153D3D]">Shailja Sharma</span>
                                                    <Pencil size={10} className="text-gray-300 group-hover:text-[#153D3D] transition-colors" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-px bg-gray-100 w-full"></div>

                                    {/* Documents List - Compact Grid */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-3 opacity-50">
                                             <FileStack size={12} />
                                             <h4 className="text-[10px] font-bold uppercase tracking-wider">Verified Documents</h4>
                                        </div>
                                        <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                                            {items.map((item) => (
                                                <div key={item.id} className="flex items-center gap-2 text-gray-500">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-400 shrink-0"></div>
                                                    <span className="text-xs font-light truncate">{item.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <div className="flex justify-center pt-4">
                                         <button onClick={handleSendToFinance} className="bg-[#153D3D] text-white pl-8 pr-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-xl shadow-[#153D3D]/10 hover:shadow-2xl hover:translate-y-[-2px] transition-all flex items-center gap-3 group">
                                            Confirm & Send Claim 
                                            <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                                <Send size={10} />
                                            </div>
                                        </button>
                                    </div>

                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 animate-in zoom-in duration-500">
                                    <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/10">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center animate-bounce">
                                            <Check size={20} className="text-emerald-600" strokeWidth={4} />
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-semibold text-[#153D3D] mb-1">Claim Submitted Successfully!</h3>
                                    <p className="text-gray-400 mb-6 text-center max-w-xs text-xs">
                                        Your claim <span className="text-[#153D3D] font-medium">#CLM-88219</span> has been processed and sent for settlement.
                                    </p>
                                    
                                    <button onClick={() => window.location.reload()} className="bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest hover:border-gray-300 hover:text-[#153D3D] transition-all shadow-sm">
                                        Return to Dashboard
                                    </button>
                                </div>
                            )}
                        </div>
                     </div>
                ) : (
                    <div className="bg-white rounded-2xl px-8 py-5 flex items-center justify-between border border-transparent shadow-sm opacity-40">
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-sm">5</div>
                            <h3 className="text-sm font-medium text-gray-400">Confirmation & Send</h3>
                        </div>
                        <ChevronDown size={18} className="text-gray-300" />
                    </div>
                )}
            </div>
            
            <div className="h-12"></div>
        </div>
    </div>
  );
};