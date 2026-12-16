
import React, { useEffect, useState } from 'react';
import { User, DollarSign, Stethoscope, ArrowRight, Sparkles, FileText, Check, ShieldCheck, FileCheck, Info, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DocumentItem, JourneyMode } from '../types';

interface AnalysisViewProps {
  onComplete: () => void;
  isActive: boolean;
  documents?: DocumentItem[];
  onScanChange: (id: string | null) => void;
  mode: JourneyMode;
}

const DocumentPreview = ({ type, isScanning }: { type: string, isScanning: boolean }) => (
    <div className="relative w-full h-40 bg-white border border-[#153D3D]/10 rounded-2xl overflow-hidden shadow-sm flex flex-col items-center justify-center p-6">
        <div className="w-full space-y-2 opacity-10">
            <div className="h-1.5 w-3/4 bg-[#153D3D] rounded-full"></div>
            <div className="h-1.5 w-1/2 bg-[#153D3D] rounded-full"></div>
            <div className="h-1.5 w-full bg-[#153D3D] rounded-full"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 bg-[#153D3D]/5 rounded-full flex items-center justify-center backdrop-blur-sm">
                <FileText size={24} className="text-[#153D3D]/40" />
            </div>
        </div>
        {isScanning && (
            <motion.div 
                initial={{ top: '-20%' }} 
                animate={{ top: '120%' }} 
                transition={{ duration: 0.8, ease: "linear", repeat: Infinity }} 
                className="absolute left-0 right-0 h-12 bg-gradient-to-b from-transparent via-[#153D3D]/10 to-transparent z-10 pointer-events-none"
            >
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#153D3D]/30 shadow-[0_0_10px_rgba(21,61,61,0.2)]"></div>
            </motion.div>
        )}
    </div>
);

export const AnalysisView: React.FC<AnalysisViewProps> = ({ onComplete, isActive, onScanChange, mode }) => {
  const [phase, setPhase] = useState<'IDLE' | 'DISCHARGE' | 'BILL' | 'COMPLETE'>('IDLE');
  const [patientData, setPatientData] = useState<boolean>(false);
  const [diagnosisData, setDiagnosisData] = useState<boolean>(false);
  const [amountData, setAmountData] = useState<boolean>(false);
  const [assistantMsg, setAssistantMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isActive) {
        setPhase('IDLE');
        setAssistantMsg(null);
        return;
    }

    const sequence = async () => {
        setPhase('DISCHARGE');
        onScanChange('discharge');
        if (mode === 'ASSISTED') setAssistantMsg("Reading your discharge summary...");
        
        await new Promise(r => setTimeout(r, 600));
        setPatientData(true);
        if (mode === 'ASSISTED') setAssistantMsg("Found patient name: Shailja Sharma.");
        
        await new Promise(r => setTimeout(r, 500));
        setDiagnosisData(true);
        if (mode === 'ASSISTED') setAssistantMsg("Medical condition identified. Checking coverage...");

        await new Promise(r => setTimeout(r, 600));
        setPhase('BILL');
        onScanChange('bill');
        if (mode === 'ASSISTED') setAssistantMsg("Looking at your hospital bill now...");

        await new Promise(r => setTimeout(r, 800));
        setAmountData(true);
        if (mode === 'ASSISTED') setAssistantMsg("Breaking down costs and room charges...");

        await new Promise(r => setTimeout(r, 700));
        setPhase('COMPLETE');
        onScanChange(null);
        if (mode === 'ASSISTED') setAssistantMsg("Finished reading! Let's see what's covered.");
    };

    sequence();
  }, [isActive, mode]);

  if (!isActive) return null;

  return (
    <div className="w-full py-4 flex flex-col gap-8">
      {/* Friendly Help Message */}
      <AnimatePresence>
        {mode === 'ASSISTED' && assistantMsg && (
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#153D3D] text-white p-5 rounded-[1.5rem] shadow-xl flex items-start gap-4 relative overflow-hidden"
            >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Sparkles size={20} className="text-white animate-pulse" />
                </div>
                <div className="flex-1">
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Claim Assistant</p>
                    <p className="text-sm font-medium leading-relaxed">{assistantMsg}</p>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Document Preview */}
          <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#FAF9F6] border border-[#153D3D]/5 rounded-[2rem] p-8 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
                {phase === 'COMPLETE' ? (
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-4">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                            <FileCheck size={40} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-xl font-bold text-[#153D3D]">Documents Checked</p>
                            <p className="text-sm text-[#153D3D]/50">Summary is ready</p>
                        </div>
                    </motion.div>
                ) : (
                    <div className="w-full space-y-6">
                        <DocumentPreview type="Discharge Summary" isScanning={phase === 'DISCHARGE'} />
                        <DocumentPreview type="Final Bill" isScanning={phase === 'BILL'} />
                    </div>
                )}
              </div>
          </div>

          {/* Found Info */}
          <div className="lg:col-span-7 space-y-4">
              <h4 className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-[0.2em] px-2">Information Found</h4>
              
              <div className="space-y-3">
                  <LiveField 
                    label="Patient Name" 
                    value="Shailja Sharma" 
                    icon={<User size={14} />} 
                    isVisible={patientData} 
                  />
                  <LiveField 
                    label="Condition" 
                    value="Acute Appendicitis" 
                    icon={<Stethoscope size={14} />} 
                    isVisible={diagnosisData}
                    forecast="COVERED"
                    forecastType="success"
                  />
                  <LiveField 
                    label="Total Amount" 
                    value="₹ 1,54,200" 
                    icon={<DollarSign size={14} />} 
                    isVisible={amountData}
                    forecast="₹ 2,000 ROOM LIMIT"
                    forecastType="warning"
                  />
              </div>

              {phase === 'COMPLETE' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-green-50 rounded-2xl border border-green-100 mt-6"
                  >
                      <div className="flex items-center gap-3">
                          <Check className="text-green-600" size={18} strokeWidth={3} />
                          <p className="text-sm font-bold text-green-900">Finished Reading</p>
                      </div>
                      <p className="text-xs text-green-700 mt-1 ml-7">
                          I've found 9 items that match your insurance plan.
                      </p>
                  </motion.div>
              )}
          </div>
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-[#153D3D]/5 mt-4">
            <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${phase === 'COMPLETE' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`}></div>
                <span className="text-xs font-bold text-[#153D3D]/40 uppercase tracking-widest">
                    {phase === 'COMPLETE' ? 'Finished' : 'Reading...'}
                </span>
            </div>
            <button 
                onClick={onComplete} 
                disabled={phase !== 'COMPLETE'} 
                className={`group px-8 py-4 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-300 ${phase === 'COMPLETE' ? 'bg-[#153D3D] text-white shadow-xl hover:-translate-y-0.5 active:scale-95' : 'bg-[#FAF9F6] text-[#153D3D]/20 cursor-not-allowed'}`}
            >
                {phase === 'COMPLETE' ? 'Check My Coverage' : 'Please wait...'}
                {phase === 'COMPLETE' && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
      </div>
    </div>
  );
};

const LiveField = ({ label, value, icon, isVisible, forecast, forecastType }: any) => (
    <div className="relative overflow-hidden">
        <AnimatePresence>
            {isVisible ? (
                <motion.div 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-4 p-4 bg-white border border-[#153D3D]/5 rounded-2xl shadow-sm hover:border-[#153D3D]/20 transition-colors group"
                >
                    <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] text-[#153D3D] flex items-center justify-center shrink-0 group-hover:bg-[#153D3D] group-hover:text-white transition-colors">
                        {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-widest">{label}</p>
                        <p className="text-sm font-bold text-[#153D3D]">{value}</p>
                    </div>
                    {forecast && (
                        <div className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider ${
                            forecastType === 'success' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                            {forecast}
                        </div>
                    )}
                </motion.div>
            ) : (
                <div className="flex items-center gap-4 p-4 opacity-10">
                    <div className="w-10 h-10 rounded-xl bg-[#153D3D]"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-2 w-16 bg-[#153D3D] rounded-full"></div>
                        <div className="h-3 w-32 bg-[#153D3D] rounded-full"></div>
                    </div>
                </div>
            )}
        </AnimatePresence>
    </div>
);
