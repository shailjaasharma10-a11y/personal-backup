
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, ShieldCheck, Send, Info, MessageSquare, Loader2, ArrowRight, HelpCircle, X } from 'lucide-react';
import { AssistantMessage, FlowStep } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface AssistantPanelProps {
  messages: AssistantMessage[];
  onSendMessage: (text: string) => void;
  activeStep: FlowStep;
  isProcessing: boolean;
  onClose?: () => void;
}

export const AssistantPanel: React.FC<AssistantPanelProps> = ({ messages, onSendMessage, activeStep, isProcessing, onClose }) => {
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const getStatusText = () => {
    switch (activeStep) {
      case 'UPLOAD': return 'Reviewing documents...';
      case 'ANALYSIS': return 'Identifying data points...';
      case 'MAPPING': return 'Applying policy logic...';
      case 'COVERAGE': return 'Finalizing adjudication...';
      case 'REVIEW': return 'Ready for submission...';
      default: return 'AI Assistant Active';
    }
  };

  return (
    <div className="w-full h-full flex flex-col glass-dock rounded-[2.5rem] shadow-2xl shadow-[#153D3D]/5 bg-white/70 backdrop-blur-xl border border-white/50 overflow-hidden">
      
      {/* Dynamic Header */}
      <div className="p-8 border-b border-[#153D3D]/5 bg-white/40 shrink-0">
          <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                  <div className="relative">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-30"></div>
                  </div>
                  <span className="text-[10px] font-bold text-[#153D3D] uppercase tracking-[0.2em]">Audit Companion</span>
              </div>
              <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-[#153D3D]/10" />
                  {onClose && (
                    <button 
                      onClick={onClose}
                      className="p-1 hover:bg-[#153D3D]/5 rounded-md text-[#153D3D]/40 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
              </div>
          </div>
          <p className="text-[11px] font-bold text-[#153D3D]/40 uppercase tracking-widest">{getStatusText()}</p>
      </div>

      {/* Message History */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="h-full flex flex-col items-center justify-center text-center px-6"
                >
                    <div className="w-14 h-14 bg-[#153D3D]/5 rounded-[2rem] flex items-center justify-center text-[#153D3D]/20 mb-6">
                        <MessageSquare size={28} />
                    </div>
                    <p className="text-[11px] font-bold text-[#153D3D]/30 uppercase tracking-[0.2em] leading-relaxed">
                        Audit Assistant Active.<br/>Select "Explain Why" on any item for a policy breakdown.
                    </p>
                </motion.div>
            ) : (
                messages.map((msg) => (
                    <motion.div 
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                        <div className={`
                            max-w-[95%] px-5 py-4 rounded-[1.5rem] text-[12px] leading-relaxed font-medium transition-all shadow-sm
                            ${msg.role === 'user' 
                                ? 'bg-[#153D3D] text-white rounded-br-none' 
                                : 'bg-white border border-[#153D3D]/5 text-[#153D3D]/80 rounded-bl-none'}
                        `}>
                            {msg.text.split('\n').map((line, i) => {
                                const isPoint = line.match(/^\d\./);
                                return (
                                    <p key={i} className={`mb-1 ${isPoint ? "mt-4 font-bold text-[#153D3D] border-l-2 border-[#153D3D] pl-3" : ""}`}>
                                        {line}
                                    </p>
                                );
                            })}
                        </div>
                        <span className="text-[9px] font-bold text-[#153D3D]/20 uppercase mt-2 px-1">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </motion.div>
                ))
            )}
          </AnimatePresence>
          {isProcessing && (
              <div className="flex items-center gap-3 text-[#153D3D]/30 text-[10px] font-bold uppercase tracking-[0.2em] ml-1">
                  <Loader2 size={12} className="animate-spin" />
                  Analyzing policy rules...
              </div>
          )}
      </div>

      {/* Contextual Input */}
      <div className="p-6 bg-white/90 border-t border-[#153D3D]/5 shrink-0">
          <form onSubmit={handleSubmit} className="relative group">
              <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask a question about your claim..."
                  className="w-full pl-6 pr-14 py-4 bg-[#FAF9F6] border border-transparent rounded-2xl text-[12px] font-medium placeholder:text-[#153D3D]/20 focus:outline-none focus:bg-white focus:border-[#153D3D]/10 transition-all shadow-inner"
              />
              <button 
                  type="submit"
                  disabled={!inputValue.trim() || isProcessing}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-[#153D3D] text-white rounded-xl shadow-lg disabled:opacity-20 transition-all"
              >
                  <ArrowRight size={16} />
              </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
              <QuickAction label="Wait Time?" onClick={() => onSendMessage("What is the typical processing time?")} />
              <QuickAction label="Exclusions?" onClick={() => onSendMessage("Which items are typically excluded?")} />
          </div>
      </div>
    </div>
  );
};

const QuickAction = ({ label, onClick }: { label: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="px-3 py-1.5 rounded-xl bg-white border border-[#153D3D]/5 text-[9px] font-bold text-[#153D3D]/40 uppercase tracking-widest hover:bg-[#153D3D] hover:text-white transition-all shadow-sm"
    >
        {label}
    </button>
);
