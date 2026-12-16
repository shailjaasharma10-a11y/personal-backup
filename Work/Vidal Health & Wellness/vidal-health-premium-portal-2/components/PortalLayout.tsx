import React, { useState } from 'react';
import LeftPanel from './LeftPanel';
import RightPanel from './RightPanel';
import MiddlePanel from './MiddlePanel';
import { WidgetType, Message, FileData, ExtractedData } from '../types';
import { USER_CONTEXT } from '../constants';

interface PortalLayoutProps {
  currentWidget: WidgetType | null;
  setCurrentWidget: (w: WidgetType) => void;
  messages: Message[];
  addMessage: (text: string, sender: 'user' | 'ai') => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  activeAgentId: string | null;
  uploadedFiles: FileData[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<FileData[]>>;
  isProcessing: boolean;
  setIsProcessing: React.Dispatch<React.SetStateAction<boolean>>;
  formData: ExtractedData;
  setFormData: React.Dispatch<React.SetStateAction<ExtractedData>>;
}

const PortalLayout: React.FC<PortalLayoutProps> = ({
  currentWidget,
  setCurrentWidget,
  messages,
  addMessage,
  isSidebarOpen,
  activeAgentId,
  uploadedFiles,
  setUploadedFiles,
  isProcessing,
  setIsProcessing,
  formData,
  setFormData
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  // Contextual Placeholder & Suggestions
  const getContextData = () => {
    switch (currentWidget) {
      case 'clarification':
        return {
          placeholder: "Refine your search...",
          suggestions: [
            { icon: '💰', text: 'Knee replacement cost' },
            { icon: '🏥', text: 'Knee surgery hospitals' },
            { icon: '⏱️', text: 'Recovery timeline' }
          ]
        };
      case 'preflight':
      case 'upload': 
        return {
          placeholder: "Ask about documents...",
          suggestions: [
            { icon: '📄', text: 'What if I don\'t have discharge summary?' },
            { icon: '📸', text: 'Can I upload photos?' },
            { icon: '🕒', text: 'How long does approval take?' }
          ]
        };
      case 'extraction': 
        return {
          placeholder: "Ask about coverage limits...",
          suggestions: [
             { icon: '💰', text: 'Why is room rent capped?' },
             { icon: '🏥', text: 'Is this a network hospital?' }
          ]
        };
      case 'form': 
        return {
          placeholder: "Need help with a field?",
          suggestions: [
             { icon: '🏥', text: 'Find hospital address' },
             { icon: '📅', text: 'Check admission date' }
          ]
        };
      case 'success':
        return {
          placeholder: "What would you like to do next?",
          suggestions: [
             { icon: '🔎', text: 'Track this claim' },
             { icon: '💊', text: 'Find physiotherapy' }
          ]
        };
      default: 
        return {
          placeholder: "Search claims, policies, or hospitals...",
          suggestions: [
             { icon: '📋', text: 'Check claim status' },
             { icon: '🏥', text: 'Find network hospital' },
             { icon: '💊', text: 'Order medicines' }
          ]
        };
    }
  };

  const contextData = getContextData();

  return (
    <div className="flex flex-col h-screen overflow-hidden animate-fade-in bg-[#F5F7FA]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md h-16 shadow-sm border-b border-neutral-200 flex items-center justify-between px-6 z-30 shrink-0 sticky top-0 relative">
        <div className="flex items-center gap-4">
          <div className="font-black text-2xl text-medical tracking-tight cursor-pointer">Vidal<span className="text-neutral-800">Health</span></div>
        </div>
        
        {/* Contextual Search */}
        <div className="flex-1 max-w-2xl mx-8 hidden md:block transition-all duration-300 relative group">
          <div className={`bg-neutral-100/80 hover:bg-white rounded-2xl flex items-center px-4 py-2.5 transition-all duration-200 border ${isSearchFocused ? 'bg-white ring-2 ring-medical/20 border-medical/30 shadow-md' : 'border-transparent'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-colors ${isSearchFocused ? 'text-medical' : 'text-neutral-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
             <input 
               type="text" 
               placeholder={contextData.placeholder}
               className="bg-transparent border-none outline-none text-sm ml-2 w-full text-neutral-600 placeholder-neutral-400 font-medium" 
               onFocus={() => setIsSearchFocused(true)}
               onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
             />
             <div className="flex items-center gap-1 text-xs text-neutral-400 font-bold bg-neutral-200/50 px-2 py-1 rounded">
                <span>⌘</span><span>K</span>
             </div>
          </div>

          {/* Smart Suggestions Dropdown */}
          {isSearchFocused && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-glass border border-neutral-100 overflow-hidden animate-slide-up origin-top p-2">
              <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider px-3 py-2">Suggested</div>
              {contextData.suggestions.map((s, i) => (
                <div key={i} className="flex items-center gap-3 p-3 hover:bg-neutral-50 rounded-lg cursor-pointer transition-colors group/item">
                  <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-lg group-hover/item:bg-white group-hover/item:shadow-sm transition-all">{s.icon}</div>
                  <span className="text-sm font-medium text-neutral-700 group-hover/item:text-medical transition-colors">{s.text}</span>
                  <span className="ml-auto text-xs text-neutral-300 group-hover/item:text-medical">↵</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 text-neutral-500 hover:text-medical transition-colors hover:bg-neutral-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border border-white"></span>
          </button>
          <div className="flex items-center gap-3 pl-4 border-l border-neutral-200 cursor-pointer group">
            <div className="text-right hidden md:block">
              <div className="text-sm font-bold text-neutral-800 group-hover:text-medical transition-colors">{USER_CONTEXT.name}</div>
              <div className="text-xs text-neutral-500 font-mono">{USER_CONTEXT.policyNo}</div>
            </div>
            <img src={USER_CONTEXT.avatar} alt="User" className="h-10 w-10 rounded-full border-2 border-white shadow-sm group-hover:scale-105 transition-transform" />
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden relative">
        <LeftPanel 
          isOpen={isSidebarOpen} 
          currentWidget={currentWidget} 
          uploadedCount={uploadedFiles.length}
        />
        
        <MiddlePanel 
          currentWidget={currentWidget}
          setCurrentWidget={setCurrentWidget}
          addMessage={addMessage}
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
          formData={formData}
          setFormData={setFormData}
        />
        
        <RightPanel 
          activeAgentId={activeAgentId} 
          messages={messages} 
          onSendMessage={(text) => addMessage(text, 'user')}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
};

export default PortalLayout;