import React, { useRef, useEffect, useState } from 'react';
import { Message } from '../types';
import { AGENTS } from '../constants';

interface RightPanelProps {
  activeAgentId: string | null;
  messages: Message[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
}

const RightPanel: React.FC<RightPanelProps> = ({ activeAgentId, messages, onSendMessage, isProcessing }) => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const activeAgent = AGENTS.find(a => a.id === activeAgentId) || AGENTS[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Simulate typing when processing
    if (isProcessing) {
      setIsTyping(true);
    } else {
      setIsTyping(false);
    }
  }, [messages, isProcessing]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 2000); // Simulate reply delay
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const suggestions = [
     "What documents do I need?",
     "Check hospital network",
     "My claim limit?"
  ];

  return (
    <div className="w-[380px] bg-white border-l border-neutral-200 flex flex-col h-full shrink-0 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-10 animate-slide-in-right">
      {/* Agent Header */}
      <div className="h-16 flex items-center px-6 border-b border-neutral-100 bg-white shadow-sm z-10">
        <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-xl mr-3 bg-gradient-to-br ${activeAgent.color} text-white shadow-md group cursor-pointer`}>
          {activeAgent.icon}
          <div className="absolute inset-0 bg-white rounded-full opacity-0 group-hover:opacity-20 transition-opacity"></div>
        </div>
        <div>
          <div className="font-bold text-neutral-800 text-sm">{activeAgent.name}</div>
          <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-green-500">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
            Online • AI Powered
          </div>
        </div>
        <button className="ml-auto text-neutral-400 hover:text-neutral-600">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
             <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
           </svg>
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-neutral-50 scrollbar-hide">
        <div className="text-center text-xs text-neutral-400 mb-6 font-medium uppercase tracking-widest">Today</div>
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && (
                <div className="w-6 h-6 rounded-full bg-white border border-neutral-100 flex items-center justify-center text-xs mr-2 shadow-sm shrink-0 mt-1">
                   {activeAgent.icon}
                </div>
            )}
            <div 
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm transform transition-all hover:scale-[1.01] ${
                msg.sender === 'user' 
                  ? 'bg-trust text-white rounded-br-sm' 
                  : 'bg-white text-neutral-700 rounded-bl-sm border border-neutral-100'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start mb-4 animate-fade-in">
             <div className="w-6 h-6 rounded-full bg-white border border-neutral-100 flex items-center justify-center text-xs mr-2 shadow-sm shrink-0 mt-1">
                {activeAgent.icon}
             </div>
             <div className="bg-white text-neutral-500 rounded-2xl rounded-bl-sm border border-neutral-100 px-4 py-3 text-sm shadow-sm flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Contextual Suggestions */}
      {!isProcessing && (
         <div className="px-4 py-2 bg-neutral-50 flex gap-2 overflow-x-auto scrollbar-hide">
            {suggestions.map(s => (
               <button key={s} onClick={() => onSendMessage(s)} className="whitespace-nowrap px-3 py-1.5 bg-white border border-neutral-200 rounded-full text-xs font-bold text-trust hover:bg-trust hover:text-white transition-colors shadow-sm">
                  {s}
               </button>
            ))}
         </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-neutral-100">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Type a message..." 
            className="w-full bg-neutral-100 text-sm text-neutral-800 rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-2 focus:ring-trust/20 transition-all placeholder-neutral-400 font-medium"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button 
            onClick={handleSend}
            className="absolute right-2 top-2 p-1.5 bg-white text-trust rounded-lg hover:bg-trust hover:text-white transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RightPanel;