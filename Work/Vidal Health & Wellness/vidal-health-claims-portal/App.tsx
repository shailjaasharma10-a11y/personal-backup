
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SearchBar, MatchStatus } from './components/SearchBar';
import { IntentChips } from './components/IntentChips';
import { SearchResults } from './components/SearchResults';
import { EmptyState } from './components/EmptyState';
import { FamilyMember } from './types';

const App: React.FC = () => {
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState('');
  const [activeMember, setActiveMember] = useState<FamilyMember>('You');
  const [isSearching, setIsSearching] = useState(false);
  const [matchStatus, setMatchStatus] = useState<MatchStatus>('idle');
  const [isListening, setIsListening] = useState(false);

  // Smart Detection for Family Member in Search
  useEffect(() => {
    const lowQuery = query.toLowerCase();
    if (lowQuery.includes('father') || lowQuery.includes('dad') || lowQuery.includes('parent')) {
      setActiveMember('Father');
    } else if (lowQuery.includes('mother') || lowQuery.includes('mom')) {
      setActiveMember('Mother');
    }
  }, [query]);

  // Simulate search loading state
  useEffect(() => {
    if (query.length >= 1) {
      setIsSearching(true);
      const timer = setTimeout(() => setIsSearching(false), 300);
      return () => clearTimeout(timer);
    } else {
      setIsSearching(false);
      if (!isListening) setMatchStatus('idle');
    }
  }, [query, isListening]);

  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => {
    setTimeout(() => {
      if (query.length === 0) setIsFocused(false);
    }, 200);
  }, [query]);

  const handleSearchChange = useCallback((val: string) => {
    setQuery(val);
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
  }, []);

  const handlePredictionClick = useCallback((term: string) => {
    setQuery(term);
  }, []);

  const toggleVoice = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice search is unavailable in this browser, try typing.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      setQuery(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error !== 'no-speech') {
        alert("Voice search failed. Please try again.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [isListening]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] antialiased">
      <Header />
      
      <main className="flex-grow pb-20">
        <Hero isExpanded={isFocused || query.length > 0} />
        
        <div className="max-w-[700px] mx-auto px-4 relative -mt-10 sm:-mt-12 z-20 transition-all duration-500">
          <SearchBar 
            query={query}
            onChange={handleSearchChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onClear={handleClear}
            onToggleVoice={toggleVoice}
            isFocused={isFocused}
            isListening={isListening}
            matchStatus={matchStatus}
          />

          <div className="relative mt-4">
            {/* Intent Chips show when focused and query is small or empty */}
            {isFocused && query.length < 1 && !isListening && (
              <IntentChips />
            )}

            {/* Progressive Search Results */}
            {query.length >= 1 && (
              <SearchResults 
                query={query} 
                activeMember={activeMember}
                onMemberChange={setActiveMember}
                isSearching={isSearching}
                onPredictionClick={handlePredictionClick}
                setMatchStatus={setMatchStatus}
              />
            )}
          </div>

          {/* Smart Empty State (when nothing is being typed) */}
          {query.length === 0 && (
            <div className={`mt-16 sm:mt-24 transition-all duration-700 ${isFocused ? 'opacity-40 blur-[2px] pointer-events-none translate-y-4' : 'opacity-100'}`}>
              <EmptyState />
            </div>
          )}
        </div>
      </main>

      {/* Background Blur Overlay when searching */}
      {(isFocused || query.length > 0 || isListening) && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-[4px] z-10 pointer-events-none transition-all duration-500 opacity-100" />
      )}
    </div>
  );
};

export default App;
