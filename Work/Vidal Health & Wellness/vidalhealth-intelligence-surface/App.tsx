
import React, { useState, useEffect } from 'react';
import CommandBar from './components/CommandBar';
import DecisionCanvas from './components/ExpansionArea';
import GenieScrollContainer from './components/GenieScrollContainer';
import ConversationHistory from './components/ConversationHistory';
import { AppointmentIntent, MemberType, ConversationThread } from './types';
import { parseIntent } from './utils/intentParser';

const App: React.FC = () => {
  const [activeIntent, setActiveIntent] = useState<AppointmentIntent | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberType>('Self');
  const [hasStartedSearch, setHasStartedSearch] = useState(false);

  // 0: Landing, 1: Search Focus, 2: Results
  const [scrollStep, setScrollStep] = useState(0);

  // Sync state with scroll step
  useEffect(() => {
    if (activeIntent) {
      setScrollStep(2);
    } else if (hasStartedSearch) {
      setScrollStep(1);
    } else {
      setScrollStep(0);
    }
  }, [activeIntent, hasStartedSearch]);

  const handleStepChange = (newStep: number) => {
    if (newStep < 0) newStep = 0;
    if (newStep > 2) newStep = 2; // Cap at max steps

    setScrollStep(newStep);

    // Reverse sync: Update app state based on scroll step
    if (newStep === 0) {
      resetAll();
    } else if (newStep === 1) {
      // Just focus search if not already
      if (!hasStartedSearch) setHasStartedSearch(true);
    }
    // Step 2 is typically triggered by search completion, but we can allow scrolling to it if intent exists
  };

  const handleSearchTrigger = (query: string) => {
    if (!query) return;

    setIsSearching(true);
    setHasStartedSearch(true);
    setScrollStep(1); // Ensure we are at search step

    // Simulate network delay for intelligence processing
    setTimeout(() => {
      const intent = parseIntent(query, selectedMember);
      setIsSearching(false);

      setActiveIntent(intent);
      // Automatically move to next step on success
      setScrollStep(2);
    }, 1200);
  };

  const updateIntent = (updates: Partial<AppointmentIntent>) => {
    if (!activeIntent) return;

    const isCoreChange = updates.member || updates.specialty || updates.date;

    if (isCoreChange) {
      setIsSearching(true);
      setTimeout(() => {
        setIsSearching(false);
        setActiveIntent(prev => prev ? { ...prev, ...updates, isConfirmed: false } : null);
      }, 800);
    } else {
      setActiveIntent({ ...activeIntent, ...updates });
    }
  };

  const resetAll = () => {
    setActiveIntent(null);
    setIsSearching(false);
    setHasStartedSearch(false);
    setScrollStep(0);
  };

  const handleResumeConversation = (thread: ConversationThread) => {
    if (thread.intent) {
      setActiveIntent(thread.intent);
      setScrollStep(2);
    }
  };

  const handleClearHistory = () => {
    // In a real app, this would clear localStorage
    console.log('History cleared');
  };

  const isLayoutActive = scrollStep > 0; // hasStartedSearch || activeIntent !== null;

  return (
    <GenieScrollContainer step={scrollStep} onStepChange={handleStepChange}>
      <div className="relative h-screen w-screen flex flex-col bg-transparent overflow-hidden">

        {/* Background Ambience */}
        <div className={`glow-orb top-[-10%] left-[-10%] bg-indigo-500 ${isLayoutActive ? 'scale-125 opacity-10' : 'opacity-5'}`} />
        <div className={`glow-orb bottom-[-10%] right-[-10%] bg-violet-500 ${isLayoutActive ? 'translate-x-[-10%] opacity-10' : 'opacity-5'}`} />

        <div className="flex-1 flex flex-col items-center relative h-full w-full pt-12 transition-all duration-1000 ease-in-out">

          {/* Top Section: Search Bar */}
          <div
            className={`w-full flex flex-col items-center transition-all duration-1000 ease-spring z-50 ${scrollStep === 0 ? 'translate-y-[30vh] scale-100' :
              scrollStep === 1 ? 'translate-y-[10vh] scale-100' :
                'translate-y-[5vh] scale-90 opacity-80'
              }`}
          >

            <div className={`text-center mb-12 transition-all duration-700 ${scrollStep === 0 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none absolute'}`}>
              <h1 className="text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
                Sync your <span className="text-transparent bg-clip-text text-gradient">care path.</span>
              </h1>
              <p className="text-xl text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
                Premium intelligence surface for <span className="text-slate-900">{selectedMember}</span>.
              </p>
            </div>

            <CommandBar
              onSearch={handleSearchTrigger}
              isSearching={isSearching}
              activeIntent={scrollStep > 0 ? (activeIntent || { member: selectedMember, specialty: null, date: 'Today' } as any) : null}
              selectedMember={selectedMember}
              onSelectMember={setSelectedMember}
              onUpdateIntent={updateIntent}
              onReset={resetAll}
            />
          </div>

          {/* Bottom Section: Decisions Space */}
          <div className={`flex-1 w-full relative transition-all duration-1000 ease-spring ${scrollStep === 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20 pointer-events-none'}`}>
            {activeIntent && !isSearching && (
              <DecisionCanvas
                intent={activeIntent}
                onConfirm={(intent) => setActiveIntent({ ...intent, isConfirmed: true })}
                onReset={resetAll}
              />
            )}
          </div>

          {/* Synchronizing Overlay */}
          {isSearching && (
            <div className="absolute top-[350px] inset-x-0 flex items-center justify-center pointer-events-none z-40">
              <div className="flex flex-col items-center gap-6 animate-reveal">
                <div className="flex gap-3 items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-200 animate-pulse" style={{ animationDelay: '0.2s' }} />
                </div>
                <span className="mono text-[10px] font-bold uppercase tracking-[0.8em] text-slate-400">Synchronizing Network</span>
              </div>
            </div>
          )}
        </div>

        {/* OS Footer Branding */}
        <div className="absolute bottom-10 left-12 opacity-30 pointer-events-none mix-blend-multiply">
          <span className="mono text-[9px] font-bold uppercase tracking-[0.6em] text-slate-500">VIS_V1.05_SARVAM_GENIE</span>
        </div>

        {/* Conversation History */}
        <ConversationHistory onResume={handleResumeConversation} onClear={handleClearHistory} />
      </div>
    </GenieScrollContainer>
  );
};

export default App;
