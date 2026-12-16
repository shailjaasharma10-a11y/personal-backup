import React, { useState } from 'react';
import HeroView from './components/HeroView';
import PortalLayout from './components/PortalLayout';
import { ViewState, WidgetType, Message, FileData } from './types';
import { MOCK_EXTRACTED_DATA } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('hero');
  const [currentWidget, setCurrentWidget] = useState<WidgetType | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  
  // Widget Flow State
  const [uploadedFiles, setUploadedFiles] = useState<FileData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState(MOCK_EXTRACTED_DATA);

  const handleStartFlow = (initialQuery: string) => {
    setView('portal');
    setCurrentWidget('clarification');
    
    // Initial AI greeting
    const newMsg: Message = {
      id: Date.now().toString(),
      text: `I noticed you're asking about "${initialQuery}". How can I assist you today?`,
      sender: 'ai',
      timestamp: new Date()
    };
    setMessages([newMsg]);
  };

  const handleAgentSelect = (agentId: string) => {
    setActiveAgentId(agentId);
    setView('portal');
    setCurrentWidget('preflight');
    
    const newMsg: Message = {
      id: Date.now().toString(),
      text: "I'm ready to help you file a new claim. Let's get your documents sorted first.",
      sender: 'ai',
      timestamp: new Date()
    };
    setMessages([newMsg]);
  };

  const addMessage = (text: string, sender: 'user' | 'ai') => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date()
    }]);
  };

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-800 overflow-hidden">
      {view === 'hero' ? (
        <HeroView 
          onSearch={(query) => handleStartFlow(query)}
          onAgentSelect={handleAgentSelect}
        />
      ) : (
        <PortalLayout 
          currentWidget={currentWidget}
          setCurrentWidget={setCurrentWidget}
          messages={messages}
          addMessage={addMessage}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          activeAgentId={activeAgentId}
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
          formData={formData}
          setFormData={setFormData}
        />
      )}
    </div>
  );
};

export default App;