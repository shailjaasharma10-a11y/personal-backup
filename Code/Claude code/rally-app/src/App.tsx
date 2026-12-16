import { useState } from 'react';
import { BrandSplash } from './components/BrandSplash';
import { SplashScreen } from './components/SplashScreen';
import { InterestSelection } from './components/InterestSelection';
import { MainApp } from './components/MainApp';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [appState, setAppState] = useState<'brand_splash' | 'splash' | 'interests' | 'main'>('brand_splash');
  const [showFeatured, setShowFeatured] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-8 font-sans">
      {/* External demo toggle: switch homepage variant */}
      {appState === 'main' && (
        <div className="fixed top-4 left-4 z-[100] bg-white rounded-full shadow-lg border border-slate-200 p-1 flex items-center gap-1 text-[12px] font-bold">
          <button
            onClick={() => setShowFeatured(true)}
            className={`px-3 py-1.5 rounded-full transition-colors ${showFeatured ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Featured + Games
          </button>
          <button
            onClick={() => setShowFeatured(false)}
            className={`px-3 py-1.5 rounded-full transition-colors ${!showFeatured ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Quick Actions
          </button>
        </div>
      )}
      {/* Mobile Device Mockup Container */}
      <div className="phone-container w-full max-w-[420px] h-[100dvh] sm:h-[850px] relative overflow-hidden shadow-2xl sm:rounded-[48px] bg-brand-paper">
        
        {/* Notch simulation for desktop view */}
        <div className="hidden sm:block absolute top-0 inset-x-0 h-6 bg-brand-ink rounded-b-3xl w-40 mx-auto z-50"></div>

        <AnimatePresence mode="wait">
          {appState === 'brand_splash' && (
            <motion.div
              key="brand_splash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="h-full w-full absolute inset-0 bg-white"
            >
              <BrandSplash onComplete={() => setAppState('splash')} />
            </motion.div>
          )}

          {appState === 'splash' && (
            <motion.div
              key="splash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="h-full w-full absolute inset-0 bg-white"
            >
              <SplashScreen onComplete={() => setAppState('interests')} />
            </motion.div>
          )}
          
          {appState === 'interests' && (
            <motion.div
              key="interests"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="h-full w-full absolute inset-0 bg-white"
            >
              <InterestSelection onComplete={() => setAppState('main')} />
            </motion.div>
          )}

          {appState === 'main' && (
            <motion.div
              key="main"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, type: 'spring', bounce: 0.2 }}
              className="h-full w-full absolute inset-0 bg-brand-surface"
            >
              <MainApp showFeatured={showFeatured} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
