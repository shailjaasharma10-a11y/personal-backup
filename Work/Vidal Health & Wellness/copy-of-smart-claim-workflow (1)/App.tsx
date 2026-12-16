import React from 'react';
import { Sidebar } from './components/Sidebar';
import { ClaimSteps } from './components/ClaimSteps';
import { Chat } from './components/Chat';
import { ChatProvider } from './context/ChatContext';
import { ClaimProvider } from './context/ClaimContext';

function App() {
  return (
    <ChatProvider>
      <ClaimProvider>
        <div className="flex h-screen w-full bg-background overflow-hidden font-sans text-gray-800">
          <Sidebar />
          <main className="flex-1 flex relative">
            <ClaimSteps />
            <Chat />
          </main>
        </div>
      </ClaimProvider>
    </ChatProvider>
  );
}

export default App;