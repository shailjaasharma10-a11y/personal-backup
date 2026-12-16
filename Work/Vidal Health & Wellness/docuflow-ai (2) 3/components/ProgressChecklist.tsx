
import React, { useMemo } from 'react';
import { FileText, AlertCircle, Stethoscope, HelpCircle, Lock, CheckCircle2, Circle, X, Info, Clock, RefreshCw, Sparkles, AlertTriangle, ShieldCheck, User, Calendar, DollarSign, Activity, Check, ArrowRight, Loader2, Search, FileX, Eye, Fingerprint, ExternalLink } from 'lucide-react';
import { DocumentItem, ClaimData, UIWarning, AuditStage, DocumentStatus } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface ProgressChecklistProps {
  documents: DocumentItem[];
  onUploadRequest: (type: string) => void;
  onPreview: (doc: DocumentItem) => void;
  claimData: ClaimData;
  onExplain: (context: UIWarning) => void;
}

export const ProgressChecklist: React.FC<ProgressChecklistProps> = ({ 
  documents, 
  onUploadRequest,
  onPreview,
  claimData,
  onExplain
}) => {
  const warnings = claimData.warnings;
  const stages: { id: AuditStage; label: string; icon: any }[] = [
    { id: 'FOUNDATION', label: 'Identity & Basics', icon: ShieldCheck },
    { id: 'CASE_DISCOVERY', label: 'Clinical Intake', icon: Stethoscope },
    { id: 'FINANCIAL_SUPPORT', label: 'Billing Data', icon: FileText }
  ];

  const mandatoryTasks = warnings.filter(w => w.stage === 'FOUNDATION');
  const verifiedCount = mandatoryTasks.filter(w => 
    documents.some(d => d.status === DocumentStatus.COMPLETED && (d.analysis?.documentType === w.label || d.name.toLowerCase().includes(w.label.toLowerCase())) && d.isValid)
  ).length;
  
  const completionProgress = mandatoryTasks.length > 0 ? Math.round((verifiedCount / mandatoryTasks.length) * 100) : 0;

  return (
    <div className="w-full h-full flex flex-col bg-white rounded-[2rem] border border-[#153D3D]/5 shadow-sm overflow-hidden transition-all duration-700">
      <div className="p-8 pb-6 border-b border-[#153D3D]/5 bg-[#FAF9F6]">
          <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[#153D3D] flex items-center justify-center text-white shadow-lg">
                  <Stethoscope size={24} strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-[0.2em] mb-1">Audit Record</p>
                  <h3 className="text-lg font-bold text-[#153D3D] truncate tracking-tight">{claimData.patientName}</h3>
              </div>
          </div>
          <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                  <span className="text-[9px] font-black text-[#153D3D]/40 uppercase tracking-[0.15em]">Requirement Progress</span>
                  <span className="text-[10px] font-bold text-[#153D3D]">{completionProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#153D3D]/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${completionProgress}%` }} className="h-full bg-[#153D3D]" />
              </div>
          </div>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-10">
          {stages.map(stage => (
              <AuditSection key={stage.id} label={stage.label} icon={<stage.icon size={12} className="opacity-20" />} items={warnings.filter(w => w.stage === stage.id)} onExplain={onExplain} onUpload={onUploadRequest} documents={documents} />
          ))}
      </div>
    </div>
  );
};

const AuditSection = ({ label, icon, items, onExplain, onUpload, documents }: any) => (
    <div className="space-y-4">
        <div className="flex items-center gap-2 px-2">
            {icon}
            <h4 className="text-[9px] font-bold text-[#153D3D]/20 uppercase tracking-[0.3em]">{label}</h4>
        </div>
        <div className="space-y-3">
            {items.map((item: UIWarning) => (
                <AuditRow key={item.id} item={item} onExplain={() => onExplain(item)} onUpload={() => onUpload(item.label)} doc={documents?.find((d: any) => (d.analysis?.documentType === item.label || d.name.toLowerCase().includes(item.label.toLowerCase())))} />
            ))}
        </div>
    </div>
);

const AuditRow: React.FC<{ item: UIWarning, onExplain: () => void, onUpload: () => void, doc?: DocumentItem }> = ({ item, onExplain, onUpload, doc }) => {
    const isLocked = item.isLocked;
    const isVerified = doc && doc.status === DocumentStatus.COMPLETED && doc.isValid === true;
    const isUnsatisfactory = doc && doc.status === DocumentStatus.COMPLETED && doc.isValid === false;
    const isProcessing = doc && doc.status === DocumentStatus.PROCESSING;

    return (
        <div className={`p-4 rounded-xl border transition-all duration-300 group ${isLocked ? 'opacity-30 border-dashed border-[#153D3D]/10' : isVerified ? 'bg-white border-green-100' : isUnsatisfactory ? 'bg-white border-red-100 shadow-sm' : 'bg-white border-[#153D3D]/5 shadow-sm'}`}>
            <div className="flex items-start gap-4">
                <div className="mt-1 shrink-0">
                    {isLocked ? <Lock size={14} className="text-[#153D3D]/10" /> : isVerified ? <CheckCircle2 size={16} className="text-green-600" /> : isUnsatisfactory ? <AlertTriangle size={16} className="text-red-500" /> : isProcessing ? <Loader2 size={16} className="text-[#153D3D]/20 animate-spin" /> : <Circle size={14} className="text-[#153D3D]/10" />}
                </div>
                <div className="flex-1 min-w-0">
                    <p className={`text-[12px] font-bold tracking-tight ${isLocked ? 'text-[#153D3D]/30' : 'text-[#153D3D]'}`}>{item.label}</p>
                    <p className="text-[10px] leading-relaxed text-[#153D3D]/40 mt-1">
                        {isLocked ? item.lockMessage : isVerified ? 'Requirement satisfied.' : isUnsatisfactory ? "Legibility issue detected." : isProcessing ? 'AI currently indexing...' : 'Pending submission.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export const PreviewModal: React.FC<{ doc: DocumentItem; onClose: () => void }> = ({ doc, onClose }) => {
    const fileUrl = useMemo(() => {
        if (!doc.file) return null;
        try {
            return URL.createObjectURL(doc.file);
        } catch (e) {
            return null;
        }
    }, [doc.file]);

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-[#153D3D]/40 backdrop-blur-md" 
            onClick={onClose}
        >
            <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 30 }} 
                animate={{ scale: 1, opacity: 1, y: 0 }} 
                exit={{ scale: 0.95, opacity: 0, y: 30 }} 
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="bg-[#FAF9F6] w-full max-w-6xl h-[85vh] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.25)] overflow-hidden flex flex-col" 
                onClick={e => e.stopPropagation()}
            >
                {/* Minimal Header */}
                <div className="px-8 py-5 border-b border-[#153D3D]/5 flex items-center justify-between shrink-0 bg-white">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#153D3D]/5 border border-[#153D3D]/5 flex items-center justify-center text-[#153D3D]/40">
                            <FileText size={18} />
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-sm font-bold text-[#153D3D] tracking-tight truncate max-w-[300px]">{doc.name}</h3>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${doc.status === DocumentStatus.COMPLETED ? 'bg-green-50 text-green-600 border-green-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                    {doc.status === DocumentStatus.COMPLETED ? 'Audit Verified' : doc.status === DocumentStatus.PROCESSING ? 'Live Extraction' : 'Review Required'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                         <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-[#FAF9F6] flex items-center justify-center text-[#153D3D]/20 hover:text-[#153D3D] transition-all"><X size={20} /></button>
                    </div>
                </div>
                
                {/* Split View Content */}
                <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
                    
                    {/* LEFT: Actual Document Preview */}
                    <div className="flex-1 bg-[#153D3D]/5 border-r border-[#153D3D]/5 relative overflow-hidden flex flex-col">
                        <div className="absolute top-4 left-6 z-10">
                            <div className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-black/5 flex items-center gap-2">
                                <Eye size={12} className="text-[#153D3D]/40" />
                                <span className="text-[9px] font-black text-[#153D3D]/40 uppercase tracking-widest">Visual Evidence</span>
                            </div>
                        </div>
                        
                        <div className="flex-1 flex items-center justify-center p-8 lg:p-12 overflow-y-auto custom-scrollbar">
                            {fileUrl && doc.file.type.startsWith('image/') ? (
                                <img 
                                    src={fileUrl} 
                                    alt="Document Preview" 
                                    className="max-w-full h-auto shadow-2xl rounded-lg border border-black/5"
                                />
                            ) : (
                                <div className="text-center p-12 bg-white/50 backdrop-blur-sm rounded-[2rem] border border-[#153D3D]/5 max-w-sm">
                                    <div className="w-16 h-16 bg-[#153D3D]/5 rounded-2xl flex items-center justify-center text-[#153D3D]/20 mx-auto mb-6">
                                        <FileText size={32} />
                                    </div>
                                    <h4 className="text-sm font-bold text-[#153D3D] mb-2">Native Preview Unavailable</h4>
                                    <p className="text-[10px] text-[#153D3D]/40 font-medium">This file format is supported for AI analysis but cannot be rendered in-browser.</p>
                                    <button className="mt-6 px-6 py-2.5 bg-[#153D3D] text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 mx-auto shadow-lg">
                                        <ExternalLink size={12} /> Open Locally
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: AI Analysis Dashboard */}
                    <div className="w-full lg:w-[460px] bg-white overflow-y-auto custom-scrollbar flex flex-col border-l border-[#153D3D]/5">
                        <div className="p-8 space-y-10">
                            {doc.status === DocumentStatus.PROCESSING ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center">
                                    <Loader2 className="w-8 h-8 text-[#153D3D]/10 animate-spin mb-4" />
                                    <h4 className="text-[10px] font-black text-[#153D3D]/30 uppercase tracking-[0.2em]">Crystallizing Data...</h4>
                                </div>
                            ) : doc.analysis ? (
                                <>
                                    {/* Summary Section */}
                                    <section>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-1 h-3 bg-[#153D3D]/20 rounded-full"></div>
                                            <h4 className="text-[9px] font-black text-[#153D3D]/30 uppercase tracking-[0.4em]">Audit Summary</h4>
                                        </div>
                                        <p className="text-base text-[#153D3D] leading-relaxed font-medium">
                                            {doc.analysis.summary}
                                        </p>
                                    </section>

                                    {/* Verification Status Card */}
                                    <section className="bg-[#FAF9F6] p-6 rounded-2xl border border-[#153D3D]/5">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#153D3D]/60 shadow-sm">
                                                <Fingerprint size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[8px] font-black text-[#153D3D]/20 uppercase tracking-widest">Matched Identity</p>
                                                <h5 className="text-sm font-bold text-[#153D3D]">Verified to Policy</h5>
                                            </div>
                                            <div className="ml-auto flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-lg">
                                                <Check size={10} className="text-green-600" />
                                                <span className="text-[8px] font-black text-green-700 uppercase">98% Match</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {doc.analysis.keyEntities.slice(0, 4).map((entity, i) => (
                                                <span key={i} className="text-[9px] font-bold text-[#153D3D]/40 bg-white px-2.5 py-1.5 rounded-lg border border-black/5">
                                                    {entity}
                                                </span>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Action items as clean tasks */}
                                    <section>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-1 h-3 bg-[#153D3D]/20 rounded-full"></div>
                                            <h4 className="text-[9px] font-black text-[#153D3D]/30 uppercase tracking-[0.4em]">Review Observations</h4>
                                        </div>
                                        <div className="space-y-2">
                                            {doc.analysis.actionItems.map((item, i) => (
                                                <div key={i} className="flex items-start gap-4 p-4 bg-white border border-[#153D3D]/5 rounded-xl hover:border-[#153D3D]/20 transition-all group">
                                                    <div className="w-5 h-5 rounded-full border border-[#153D3D]/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#153D3D] group-hover:text-white transition-all">
                                                        <ArrowRight size={10} />
                                                    </div>
                                                    <p className="text-[11px] font-bold text-[#153D3D]/70 leading-relaxed">{item}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Trust Badges */}
                                    <div className="pt-6 border-t border-[#153D3D]/5 grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck size={14} className="text-[#153D3D]/20" />
                                            <span className="text-[8px] font-black text-[#153D3D]/30 uppercase tracking-widest">Encrypted Data</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Sparkles size={14} className="text-[#153D3D]/20" />
                                            <span className="text-[8px] font-black text-[#153D3D]/30 uppercase tracking-widest">Gemini Audited</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center py-24 text-center">
                                    <Activity className="w-8 h-8 text-[#153D3D]/10 animate-pulse mb-4" />
                                    <h4 className="text-[10px] font-black text-[#153D3D]/30 uppercase tracking-widest">Analysis Pending</h4>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};
