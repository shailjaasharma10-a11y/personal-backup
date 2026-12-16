
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Workspace } from './components/Workspace';
import { PreviewModal } from './components/ProgressChecklist';
import { HomeView } from './components/HomeView';
import { AnalysisView } from './components/AnalysisView';
import { PolicyMappingView } from './components/PolicyMappingView';
import { CoverageView } from './components/CoverageView';
import { ReviewView } from './components/ReviewView';
import { SuccessView } from './components/SuccessView';
import { JourneyChoice } from './components/JourneyChoice';
import { AssistantPanel } from './components/AssistantPanel';
import { DocumentItem, DocumentStatus, FlowStep, ClaimData, JourneyMode, AssistantMessage, UIWarning } from './types';
import { analyzeDocument } from './services/gemini';
import { GoogleGenAI } from '@google/genai';
import { CheckCircle2, ChevronDown, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TRANSITION_EXPAND = { duration: 0.4, ease: [0.22, 1, 0.36, 1] };

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('LANDING');
  const [expandedStep, setExpandedStep] = useState<FlowStep>('LANDING');
  const [journeyMode, setJourneyMode] = useState<JourneyMode>('SELF');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAssistantVisible, setIsAssistantVisible] = useState(true);
  
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([]);
  const [isAssistantThinking, setIsAssistantThinking] = useState(false);

  const isExpanded = (step: FlowStep) => expandedStep === step;

  useEffect(() => { 
    setExpandedStep(currentStep); 
    if (currentStep !== 'LANDING' && currentStep !== 'JOURNEY_SELECT') {
        const element = document.getElementById(`step-${currentStep}`);
        if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentStep]);

  const getDocByLabel = useCallback((label: string) => {
    return documents.find(d => 
      d.status === DocumentStatus.COMPLETED && 
      (d.targetRequirement === label || d.analysis?.documentType === label || d.name.toLowerCase().includes(label.toLowerCase()))
    );
  }, [documents]);

  const activeAuditTasks = useMemo((): UIWarning[] => {
    const tasks: UIWarning[] = [];
    
    tasks.push({
      id: 'm-kyc', stage: 'FOUNDATION', severity: 'CRITICAL', label: 'ID Proof',
      description: 'Matches Your Name', actionable: true, type: 'DOCUMENT', isMandatory: true,
      rationale: '', consequence: 'Verify identity for payment',
    });

    tasks.push({
      id: 'm-ds', stage: 'FOUNDATION', severity: 'CRITICAL', label: 'Discharge Summary',
      description: 'Your hospital discharge papers.', actionable: true, type: 'DOCUMENT', isMandatory: true,
      rationale: '', consequence: 'Check treatment details',
    });

    tasks.push({
      id: 'm-bill', stage: 'FOUNDATION', severity: 'CRITICAL', label: 'Hospital Bill',
      description: 'The final bill from the hospital.', actionable: true, type: 'DOCUMENT', isMandatory: true,
      rationale: '', consequence: 'Calculate final payment',
    });

    const ds = getDocByLabel('Discharge Summary');
    if (ds && ds.isValid) {
      const summaryText = ds?.analysis?.summary.toLowerCase() || "";
      if (summaryText.includes('accident') || summaryText.includes('trauma')) {
        tasks.push({
          id: 'c-mlc', stage: 'CASE_DISCOVERY', severity: 'CRITICAL', label: 'Accident Report',
          description: 'Required for accident cases.', actionable: true, type: 'DOCUMENT', isMandatory: true,
          rationale: '', consequence: 'Confirm injury coverage',
        });
      }
    } else {
      tasks.push({
        id: 'CASE_SPECIFIC_LOCK', stage: 'CASE_DISCOVERY', severity: 'MEDIUM', label: 'Extra Records',
        description: 'Context pending.', actionable: false, type: 'DOCUMENT', isMandatory: false,
        rationale: '', consequence: 'Need medical summary first', isLocked: true,
        lockMessage: 'Unlock after Discharge Summary'
      });
    }

    return tasks;
  }, [documents, getDocByLabel]);

  const claimData: ClaimData = {
    totalClaimed: 154200, policyLimit: 500000, approvedAmount: (getDocByLabel('Hospital Bill')?.isValid === true) ? 141000 : 0,
    deductible: 0, policyNumber: "88219-X", patientName: "Shailja Sharma",
    lineItems: [
        { id: 'li-1', category: 'Room', description: 'Room Charges', claimedAmount: 35000, admissibleAmount: 30500, status: 'PARTIAL', policyRule: 'Max room rent is ₹5,000/day.' },
        { id: 'li-2', category: 'Medical', description: 'Surgery Fee', claimedAmount: 85000, admissibleAmount: 85000, status: 'COVERED', policyRule: 'Covered by your plan.' },
    ], 
    policyChecks: [], 
    warnings: activeAuditTasks,
  };

  const handleExplainTask = async (task: UIWarning) => {
    if (!isAssistantVisible) setIsAssistantVisible(true);
    setIsAssistantThinking(true);
    setAssistantMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: `Why do you need my "${task.label}"?`, timestamp: new Date() }]);
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const res = await ai.models.generateContent({ 
            model: 'gemini-3-flash-preview', 
            contents: `Explain in simple words why ${task.label} is needed for an insurance claim. Purpose: ${task.consequence}. Under 20 words.` 
        });
        setAssistantMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: res.text || "This is needed to process your claim.", timestamp: new Date() }]);
    } catch (e) {
        setAssistantMessages(prev => [...prev, { id: 'err', role: 'assistant', text: "I'm having trouble connecting right now.", timestamp: new Date() }]);
    } finally { setIsAssistantThinking(false); }
  };

  const handleFilesAdded = useCallback(async (files: File[], targetLabel?: string) => {
    const newDocs: DocumentItem[] = files.map(file => ({
      id: Math.random().toString(36).substring(7), file, name: file.name, size: file.size, type: file.type,
      status: DocumentStatus.PENDING, uploadDate: new Date(), isValid: true,
      targetRequirement: targetLabel
    }));
    setDocuments(prev => [...prev, ...newDocs]);
    setIsAnalyzing(true);
    await Promise.all(newDocs.map(doc => processDocument(doc.id, doc.file, doc.targetRequirement)));
    setIsAnalyzing(false);
  }, []);

  const processDocument = async (id: string, file: File, targetLabel?: string) => {
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: DocumentStatus.PROCESSING } : d));
    
    try {
      // Add a cinematic artificial delay to allow the "Deep Scan" expansion to be appreciated by the user
      await new Promise(r => setTimeout(r, 2500));
      
      const result = await analyzeDocument(file);
      
      const isIDProof = targetLabel === 'ID Proof' || result.documentType === 'ID Card';
      const hasPreviousAttempt = documents.some(d => d.targetRequirement === 'ID Proof' && d.status === DocumentStatus.COMPLETED);
      
      const isLegible = isIDProof && !hasPreviousAttempt ? false : result.confidenceScore > 0.8;
      
      setDocuments(prev => prev.map(d => {
          if (d.id === id) {
              const autoMapLabel = !d.targetRequirement ? result.documentType : d.targetRequirement;
              return { 
                ...d, status: DocumentStatus.COMPLETED, analysis: result, isValid: isLegible, 
                targetRequirement: autoMapLabel,
                warning: isLegible ? undefined : "Image is too blurry. Please take a clearer photo." 
              };
          }
          return d;
      }));
    } catch (e) {
      setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: DocumentStatus.ERROR } : d));
    }
  };

  const isFutureStep = (current: FlowStep, target: FlowStep) => {
      const STEPS: FlowStep[] = ['LANDING', 'JOURNEY_SELECT', 'UPLOAD', 'ANALYSIS', 'MAPPING', 'COVERAGE', 'REVIEW', 'SUBMITTED'];
      return STEPS.indexOf(target) > STEPS.indexOf(current);
  }

  const isCompletedStep = (current: FlowStep, target: FlowStep) => {
      const STEPS: FlowStep[] = ['LANDING', 'JOURNEY_SELECT', 'UPLOAD', 'ANALYSIS', 'MAPPING', 'COVERAGE', 'REVIEW', 'SUBMITTED'];
      return STEPS.indexOf(target) < STEPS.indexOf(current);
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#FAF9F6]">
      <Sidebar 
        activeStep={expandedStep} furthestStep={currentStep} onNavigate={setExpandedStep}
        onBackToHome={() => setCurrentStep('LANDING')} isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      
      <div className="flex-1 flex flex-col h-full transition-all duration-300 relative z-0" style={{ marginLeft: isSidebarCollapsed ? '80px' : '300px' }}>
        <TopBar />
        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-10 scroll-smooth">
            <div className="max-w-[1200px] mx-auto w-full pb-32">
                <AnimatePresence mode="wait">
                    {currentStep === 'LANDING' ? (
                        <HomeView onStartClaim={() => setCurrentStep('JOURNEY_SELECT')} />
                    ) : currentStep === 'JOURNEY_SELECT' ? (
                        <JourneyChoice onSelect={(m) => { setJourneyMode(m); setCurrentStep('UPLOAD'); }} />
                    ) : (
                        <div className="grid grid-cols-12 gap-10 items-start pt-2">
                            <div className={`${isAssistantVisible ? 'col-span-12 xl:col-span-8' : 'col-span-12'} min-w-0 transition-all duration-500`}>
                                <header className="mb-10 flex justify-between items-end px-2">
                                    <div>
                                      <h1 className="text-4xl font-black text-[#153D3D] tracking-tighter">Claim Summary</h1>
                                      <p className="text-[#153D3D]/30 text-[10px] mt-1 font-black uppercase tracking-[0.25em]">Friendly Claims Assistant</p>
                                    </div>
                                    {!isAssistantVisible && (
                                      <button onClick={() => setIsAssistantVisible(true)} className="flex items-center gap-3 px-5 py-2.5 bg-[#153D3D] rounded-full text-white text-[9px] font-black uppercase tracking-widest transition-all shadow-lg hover:-translate-y-0.5">
                                        <MessageSquare size={12} /> Chat with AI
                                      </button>
                                    )}
                                </header>
                                
                                <div className="flex flex-col gap-5 relative">
                                    <StepCard id="step-UPLOAD" title="1. Add Documents" stepNumber={1} isExpanded={isExpanded('UPLOAD')} isCompleted={isCompletedStep(currentStep, 'UPLOAD')} isDisabled={false} onToggle={() => setExpandedStep('UPLOAD')}>
                                        <Workspace 
                                          documents={documents} 
                                          warnings={activeAuditTasks} 
                                          onFilesAdded={handleFilesAdded} 
                                          onPreview={setPreviewDoc} 
                                          onExplain={handleExplainTask}
                                          isProcessing={isAnalyzing}
                                          onContinue={() => setCurrentStep('ANALYSIS')}
                                        />
                                    </StepCard>

                                    <StepCard id="step-ANALYSIS" title="2. We're Reading Them" stepNumber={2} isExpanded={isExpanded('ANALYSIS')} isCompleted={isCompletedStep(currentStep, 'ANALYSIS')} isDisabled={isFutureStep(currentStep, 'ANALYSIS')} onToggle={() => setExpandedStep('ANALYSIS')}>
                                        <AnalysisView onComplete={() => setCurrentStep('MAPPING')} isActive={isExpanded('ANALYSIS')} documents={documents} onScanChange={() => {}} mode={journeyMode} />
                                    </StepCard>

                                    <StepCard id="step-MAPPING" title="3. Coverage Check" stepNumber={3} isExpanded={isExpanded('MAPPING')} isCompleted={isCompletedStep(currentStep, 'MAPPING')} isDisabled={isFutureStep(currentStep, 'MAPPING')} onToggle={() => setExpandedStep('MAPPING')}>
                                        <PolicyMappingView claimData={claimData} onContinue={() => setCurrentStep('COVERAGE')} isActive={isExpanded('MAPPING')} mode={journeyMode} onExplainItem={() => {}} />
                                    </StepCard>

                                    <StepCard id="step-COVERAGE" title="4. Final Payment" stepNumber={4} isExpanded={isExpanded('COVERAGE')} isCompleted={isCompletedStep(currentStep, 'COVERAGE')} isDisabled={isFutureStep(currentStep, 'COVERAGE')} onToggle={() => setExpandedStep('COVERAGE')}>
                                        <CoverageView claimData={claimData} onContinue={() => setCurrentStep('REVIEW')} isActive={isExpanded('COVERAGE')} />
                                    </StepCard>

                                    <StepCard id="step-REVIEW" title="5. Confirm & Send" stepNumber={5} isExpanded={isExpanded('REVIEW')} isCompleted={isCompletedStep(currentStep, 'REVIEW')} isDisabled={isFutureStep(currentStep, 'REVIEW')} onToggle={() => setExpandedStep('REVIEW')}>
                                        <ReviewView documents={documents} claimData={claimData} onSubmit={() => setCurrentStep('SUBMITTED')} isActive={isExpanded('REVIEW')} />
                                    </StepCard>

                                     {currentStep === 'SUBMITTED' && <div className="mt-8 relative z-10"><SuccessView /></div>}
                                </div>
                            </div>

                            <AnimatePresence>
                              {isAssistantVisible && (
                                <motion.aside 
                                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                                  className="hidden xl:block col-span-4 sticky top-6 h-[calc(100vh-8rem)]"
                                >
                                    <AssistantPanel 
                                      messages={assistantMessages} 
                                      onSendMessage={(t) => setAssistantMessages(prev => [...prev, { id: Math.random().toString(), role: 'user', text: t, timestamp: new Date() }])} 
                                      activeStep={expandedStep} 
                                      isProcessing={isAssistantThinking}
                                      onClose={() => setIsAssistantVisible(false)}
                                    />
                                </motion.aside>
                              )}
                            </AnimatePresence>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </main>
      </div>
      <AnimatePresence>{previewDoc && <PreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />}</AnimatePresence>
    </div>
  );
};

interface StepCardProps { id: string; title: string; stepNumber: number; isExpanded: boolean; isCompleted: boolean; isDisabled: boolean; onToggle: () => void; children: React.ReactNode; }
const StepCard: React.FC<StepCardProps> = ({ id, title, stepNumber, isExpanded, isCompleted, isDisabled, onToggle, children }) => (
    <motion.div layout id={id} transition={TRANSITION_EXPAND} className={`relative overflow-hidden transition-all duration-500 ${isExpanded ? 'bg-white rounded-[2rem] z-10 mb-2 shadow-sm border border-[#153D3D]/5' : 'bg-[#FAF9F6]/50 backdrop-blur-md rounded-[1.2rem] cursor-pointer hover:bg-white transition-colors shadow-sm opacity-80 border border-transparent'}`}>
        <div onClick={!isDisabled ? onToggle : undefined} className={`flex items-center justify-between px-6 ${isExpanded ? 'py-6 border-b border-[#153D3D]/5' : 'py-4'}`}>
            <div className="flex items-center gap-6 relative z-10">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black transition-all duration-500 ${isExpanded ? 'bg-[#153D3D] text-white shadow-lg shadow-[#153D3D]/10' : isCompleted ? 'bg-[#153D3D] text-white' : 'bg-[#153D3D]/5 text-[#153D3D]/40'}`}>
                    {isCompleted && !isExpanded ? <CheckCircle2 size={16} /> : stepNumber}
                </div>
                <h3 className={`font-bold tracking-tight transition-all duration-500 ${isExpanded ? 'text-xl text-[#153D3D]' : 'text-base text-[#153D3D]/50'}`}>{title}</h3>
            </div>
            {!isDisabled && (
                <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} className="text-[#153D3D]/10">
                    <ChevronDown size={20} />
                </motion.div>
            )}
        </div>
        <AnimatePresence>
            {isExpanded && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-hidden">
                    <div className="px-6 pb-8 pt-2">{children}</div>
                </motion.div>
            )}
        </AnimatePresence>
    </motion.div>
);

export default App;
