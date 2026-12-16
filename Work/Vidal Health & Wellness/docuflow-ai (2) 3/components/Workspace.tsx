z
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, CheckCircle2, AlertTriangle, AlertCircle,
    HelpCircle, UploadCloud, Eye, Loader2, Sparkles,
    ChevronRight, RefreshCcw, CloudUpload,
    Target, Lock, Fingerprint, Check, Camera, MessageCircle, Info, Smartphone, QrCode, UserCheck, Image, Scan, Activity, Zap, Search, Plus
} from 'lucide-react';
import { DocumentItem, UIWarning, DocumentStatus } from '../types';

interface WorkspaceProps {
    documents: DocumentItem[];
    warnings: UIWarning[];
    onFilesAdded: (files: File[], targetLabel: string) => void;
    onPreview: (doc: DocumentItem) => void;
    onExplain: (task: UIWarning) => void;
    isProcessing: boolean;
    onContinue: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
    documents, warnings, onFilesAdded, onPreview, onExplain, isProcessing, onContinue
}) => {
    const foundationTasks = warnings.filter(w => w.stage === 'FOUNDATION');
    const discoveryTasks = warnings.filter(w => w.stage === 'CASE_DISCOVERY');

    const hasUploads = documents.length > 0;

    const completedCount = warnings.filter(w => {
        const doc = documents.find(d =>
            (d.targetRequirement === w.label || d.analysis?.documentType === w.label || d.name.toLowerCase().includes(w.label.toLowerCase())) &&
            d.status === DocumentStatus.COMPLETED && d.isValid
        );
        return !!doc;
    }).length;

    return (
        <div className="flex flex-col gap-10">

            {/* 1. Add Documents Header Card - Dark Green Design */}
            <section className="relative px-1">
                <div className="bg-[#153D3D] rounded-[2.5rem] p-8 md:px-12 md:py-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-[#153D3D]/20 relative overflow-hidden group">
                    <input
                        type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-20"
                        onChange={(e) => e.target.files && onFilesAdded(Array.from(e.target.files), "")}
                    />

                    <div className="flex items-center gap-8 w-full md:w-auto">
                        <div className="text-3xl md:text-4xl font-bold text-white/90 shrink-0">1</div>
                        <div className="flex flex-col">
                            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-none mb-2">Add Documents</h2>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                                <p className="text-[10px] md:text-[11px] font-bold text-white/50 uppercase tracking-[0.2em]">Drag and drop medical records or invoices</p>
                            </div>
                        </div>
                    </div>

                    <div className="shrink-0 w-full md:w-auto flex justify-center md:block pointer-events-none relative z-30">
                        <div className="inline-flex items-center gap-3 bg-white px-8 py-3.5 rounded-xl shadow-lg select-none hover:scale-105 transition-transform">
                            <Plus size={18} strokeWidth={3} className="text-[#153D3D]" />
                            <span className="text-[11px] font-black text-[#153D3D] uppercase tracking-[0.2em]">Upload File</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Precision Rows */}
            <div className="space-y-10">
                <WorkbenchSection title="Primary Verification" items={foundationTasks} documents={documents} onFilesAdded={onFilesAdded} onPreview={onPreview} onExplain={onExplain} />
                <WorkbenchSection title="Supporting Evidence" items={discoveryTasks} documents={documents} onFilesAdded={onFilesAdded} onPreview={onPreview} onExplain={onExplain} />
            </div>

            {/* 3. Navigation */}
            <AnimatePresence>
                {completedCount >= 3 && (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="pt-6 flex justify-end">
                        <button
                            onClick={onContinue} disabled={isProcessing}
                            className="group bg-[#153D3D] text-white px-10 py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.4em] flex items-center gap-8 shadow-xl hover:-translate-y-1 transition-all"
                        >
                            <span>{isProcessing ? 'Auditing...' : 'Run Audit Scan'}</span>
                            <ChevronRight size={18} strokeWidth={3} className="group-hover:translate-x-2 transition-transform" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const WorkbenchSection = ({ title, items, documents, onFilesAdded, onPreview, onExplain }: any) => (
    <div className="space-y-4">
        <h2 className="text-[9px] font-black text-[#153D3D]/20 uppercase tracking-[0.4em] px-2">{title}</h2>
        <div className="flex flex-col gap-2">
            {items.map((item: UIWarning) => {
                const doc = documents.find((d: any) =>
                    (d.targetRequirement === item.label || d.analysis?.documentType === item.label || d.name.toLowerCase().includes(item.label.toLowerCase()))
                );
                return (
                    <AuditRow key={item.id} item={item} doc={doc} onFilesAdded={onFilesAdded} onPreview={onPreview} onExplain={onExplain} />
                );
            })}
        </div>
    </div>
);

const AuditRow = ({ item, doc, onFilesAdded, onPreview, onExplain }: any) => {
    const isLocked = item.isLocked;
    const isProcessing = doc && doc.status === DocumentStatus.PROCESSING;
    const isError = doc && doc.status === DocumentStatus.ERROR;
    const isInvalid = doc && doc.status === DocumentStatus.COMPLETED && !doc.isValid;
    const isCompleted = doc && doc.status === DocumentStatus.COMPLETED && doc.isValid;

    return (
        <motion.div
            layout
            className={`
                relative rounded-xl border transition-all duration-500 flex flex-col overflow-hidden
                ${isLocked ? 'opacity-40 bg-[#FAF9F6]/50 border-transparent h-16' :
                    isProcessing ? 'bg-white border-[#153D3D]/10 shadow-lg h-[140px] z-10' :
                        isCompleted ? 'bg-white border-[#153D3D]/5 shadow-sm h-16' :
                            'bg-white border-[#153D3D]/10 hover:border-[#153D3D]/20 shadow-sm h-16'}
            `}
        >
            <div className="h-16 flex items-center px-6 gap-6 shrink-0">
                {/* Status Visual - Minimal Icons */}
                <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-500 ${isCompleted ? 'bg-[#153D3D] text-white shadow-md shadow-[#153D3D]/10' : isInvalid || isError ? 'bg-red-500 text-white animate-pulse' : 'bg-[#FAF9F6] text-[#153D3D]/20 border border-[#153D3D]/5'}`}>
                    {isCompleted ? <Check size={14} strokeWidth={4} /> : isInvalid || isError ? <AlertTriangle size={14} /> : isLocked ? <Lock size={12} /> : isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Target size={14} strokeWidth={3} />}
                </div>

                <div className="flex-1 min-w-0 flex items-center gap-8">
                    <div className="min-w-[140px]">
                        <h5 className={`text-[12px] font-bold tracking-tight ${isLocked ? 'text-[#153D3D]/20' : 'text-[#153D3D]'}`}>{item.label}</h5>
                        <p className="text-[7px] font-black text-[#153D3D]/20 uppercase tracking-[0.2em] mt-0.5">{item.description}</p>
                    </div>

                    {/* Status Tags */}
                    {!isProcessing && (
                        <div className="hidden md:flex flex-1 items-center gap-3">
                            <AnimatePresence mode="wait">
                                {isCompleted ? (
                                    <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
                                        <MetadataBadge icon={<UserCheck size={10} />} label="Matches You" status="YES" color="green" />
                                        <MetadataBadge icon={<Image size={10} />} label="Clear Image" status="YES" color="green" />
                                    </motion.div>
                                ) : isInvalid || isError ? (
                                    <div className="flex items-center gap-2 text-red-500/60">
                                        <AlertCircle size={10} />
                                        <span className="text-[8px] font-black uppercase tracking-widest">{doc?.warning || "Extraction Error"}</span>
                                    </div>
                                ) : !isLocked && (
                                    <span className="text-[8px] font-bold text-[#153D3D]/10 uppercase tracking-[0.2em]">Record missing</span>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    {/* Always show Eye button if a document is present, regardless of status */}
                    {doc && (
                        <button
                            onClick={() => onPreview(doc)}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#153D3D]/40 hover:text-[#153D3D] hover:bg-[#FAF9F6] transition-all"
                            title="Preview Document"
                        >
                            <Eye size={16} />
                        </button>
                    )}

                    {isProcessing ? (
                        <div className="px-3 py-1.5 bg-[#FAF9F6] rounded-lg border border-[#153D3D]/5">
                            <span className="text-[8px] font-black text-[#153D3D]/40 uppercase tracking-widest">Analyzing...</span>
                        </div>
                    ) : isLocked ? (
                        <Lock size={14} className="text-[#153D3D]/10" />
                    ) : (
                        <label className="cursor-pointer group/btn">
                            <input type="file" className="hidden" onChange={(e) => e.target.files && onFilesAdded(Array.from(e.target.files), item.label)} />
                            <div className={`px-5 py-2 rounded-lg font-black text-[8px] uppercase tracking-[0.2em] transition-all ${isInvalid || isError ? 'bg-red-500 text-white shadow-lg hover:bg-red-600' : 'bg-[#FAF9F6] text-[#153D3D]/30 border border-[#153D3D]/5 hover:bg-[#153D3D] hover:text-white hover:shadow-lg'}`}>
                                {isInvalid || isError ? 'Fix Detail' : doc ? 'Update Document' : 'Upload Document'}
                            </div>
                        </label>
                    )}
                </div>
            </div>

            {/* Expanded Analysis View - Simple & Zen */}
            <AnimatePresence>
                {isProcessing && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-6 pb-6 pt-2 flex items-center gap-6 border-t border-[#153D3D]/5"
                    >
                        <div className="w-20 h-16 bg-[#FAF9F6] rounded-lg border border-[#153D3D]/5 flex items-center justify-center relative overflow-hidden shrink-0">
                            <FileText size={20} className="text-[#153D3D]/10" />
                            <motion.div
                                animate={{ top: ['0%', '100%'] }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                className="absolute left-0 right-0 h-[1px] bg-[#153D3D]/20 z-10"
                            />
                        </div>
                        <div className="flex-1 space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-[9px] font-black text-[#153D3D]/40 uppercase tracking-widest">AI Extraction Active</span>
                                <span className="text-[8px] font-bold text-[#153D3D]/20">Processing metadata...</span>
                            </div>
                            <div className="w-full h-1 bg-[#153D3D]/5 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: '0%' }}
                                    animate={{ width: '60%' }}
                                    transition={{ duration: 2, ease: "easeOut" }}
                                    className="h-full bg-[#153D3D]/20"
                                />
                            </div>
                            <div className="flex gap-4">
                                <StepIndicator label="Read Text" active={true} />
                                <StepIndicator label="Verify ID" active={true} />
                                <StepIndicator label="Policy Match" active={false} />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const StepIndicator = ({ label, active }: { label: string, active: boolean }) => (
    <div className="flex items-center gap-1.5">
        <div className={`w-1 h-1 rounded-full ${active ? 'bg-green-500' : 'bg-[#153D3D]/10'}`}></div>
        <span className={`text-[7px] font-black uppercase tracking-widest ${active ? 'text-[#153D3D]/60' : 'text-[#153D3D]/20'}`}>{label}</span>
    </div>
);

const MetadataBadge = ({ icon, label, status, color }: any) => (
    <div className={`flex items-center gap-1.5 px-2 py-1 bg-${color}-50/50 border border-${color}-100/50 rounded-md transition-all`}>
        <div className={`text-${color}-600/60 shrink-0`}>{icon}</div>
        <span className={`text-[7px] font-bold text-${color}-900/40 uppercase tracking-tighter`}>{label}</span>
        <span className={`text-[7px] font-black text-${color}-600/80 uppercase`}>{status}</span>
    </div>
);
