import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Lightbulb, PanelRightClose, PanelRightOpen, MessageSquare, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext';

export const Chat: React.FC = () => {
  const { messages, isLoading, sendMessage } = useChat();
  const [inputValue, setInputValue] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isCollapsed]);

  const handleSend = () => {
    if (inputValue.trim()) {
        sendMessage(inputValue);
        setInputValue('');
    }
  };

  const handleQuickAction = (text: string) => {
      sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isCollapsed) {
      return (
          <div className="w-[80px] bg-white border-l border-gray-100 h-screen flex flex-col items-center py-6 z-20 transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] relative">
              <button 
                onClick={() => setIsCollapsed(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-[#153D3D] hover:bg-gray-50 transition-all mb-8"
                title="Expand Chat"
              >
                <PanelRightOpen size={18} strokeWidth={1.5} />
              </button>
              
              <div className="flex flex-col gap-6 items-center flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#153D3D]/5 flex items-center justify-center text-[#153D3D] shadow-sm animate-in zoom-in duration-300 delay-100">
                      <Sparkles size={18} strokeWidth={1.5} />
                  </div>
                  <div className="vertical-text text-[10px] font-bold text-gray-300 tracking-[0.3em] uppercase rotate-180 whitespace-nowrap flex items-center gap-2" style={{ writingMode: 'vertical-rl' }}>
                      Audit Companion
                  </div>
              </div>
          </div>
      )
  }

  return (
    <div className="w-[340px] bg-white border-l border-gray-100 h-screen flex flex-col z-20 shadow-[-10px_0_40px_rgba(0,0,0,0.01)] font-sans transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1.0)] relative">
      
      {/* Header */}
      <div className="pt-6 px-6 pb-4 border-b border-gray-50">
        <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#153D3D]/5 flex items-center justify-center text-[#153D3D]">
                    <Sparkles size={16} strokeWidth={2} />
                </div>
                <div>
                    <h2 className="text-sm font-bold text-gray-800 tracking-wide">Audit Companion</h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Online</span>
                    </div>
                </div>
            </div>
            
            <button 
                onClick={() => setIsCollapsed(true)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-[#153D3D] hover:bg-gray-50 transition-all"
                title="Collapse Chat"
            >
                <PanelRightClose size={18} strokeWidth={1.5} />
            </button>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <p className="text-[10px] font-medium text-gray-500 leading-relaxed">
                I'm reviewing the documents for <span className="font-bold text-[#153D3D]">Claim #88219</span>. Ask me anything about the coverage.
            </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'items-start'} animate-in slide-in-from-bottom-2 fade-in duration-300`}>
             
             {msg.role === 'model' && (
                <div className="w-7 h-7 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm flex-shrink-0 text-gray-400 mt-1">
                    <Lightbulb size={12} strokeWidth={2} />
                </div>
             )}

             <div className={`p-3.5 text-[12px] leading-relaxed shadow-sm font-light ${
                 msg.role === 'user' 
                 ? 'bg-[#153D3D] text-white rounded-[18px] rounded-tr-sm max-w-[85%]' 
                 : 'bg-white text-gray-600 border border-gray-100 rounded-[18px] rounded-tl-none'
             }`}>
                 {msg.text}
             </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex gap-3 items-start animate-in fade-in">
                 <div className="w-7 h-7 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm flex-shrink-0 text-gray-300 mt-1">
                    <Lightbulb size={12} strokeWidth={2} />
                </div>
                 <div className="bg-white p-4 rounded-[20px] rounded-tl-none border border-gray-100 flex gap-1 items-center h-12">
                    <span className="w-1 h-1 bg-gray-300 rounded-full animate-bounce"></span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full animate-bounce delay-75"></span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full animate-bounce delay-150"></span>
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer */}
      <div className="p-6 pt-4 border-t border-gray-50 bg-white">
        {/* Quick Actions */}
        <div className="flex gap-2 justify-start mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {['Wait time?', 'Exclusions?', 'Coverage?'].map(action => (
                <button 
                    key={action}
                    onClick={() => handleQuickAction(action)}
                    className="flex-shrink-0 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-[9px] font-bold text-gray-400 hover:text-[#153D3D] hover:border-[#153D3D] hover:bg-gray-50 transition-all tracking-[0.1em] uppercase"
                >
                    {action}
                </button>
            ))}
        </div>
        
        {/* Input */}
        <div className="relative group">
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about your claim..."
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-4 pr-12 py-4 text-[13px] font-light placeholder-gray-400 text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#153D3D] focus:bg-white transition-all shadow-sm group-hover:border-gray-300"
            />
            <button 
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className="absolute right-2 top-2 bottom-2 w-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:bg-[#153D3D] hover:text-white hover:border-[#153D3D] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
                <ArrowRight size={16} strokeWidth={2} />
            </button>
        </div>
      </div>
    </div>
  );
};