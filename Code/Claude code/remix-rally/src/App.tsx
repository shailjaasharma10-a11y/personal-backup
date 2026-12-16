import { useState } from 'react';
import { BrandSplash } from './components/BrandSplash';
import { SplashScreen } from './components/SplashScreen';
import { TennisBallInterests } from './components/TennisBallInterests';
import { AutoJoinView } from './components/AutoJoinView';
import { MainApp } from './components/MainApp';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from './theme';

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

function AppShell() {
  const { dark, toggleDark } = useTheme();
  const [appState, setAppState] = useState<'brand_splash' | 'splash' | 'interests' | 'auto_join' | 'main'>('brand_splash');
  const [interests, setInterests] = useState<string[]>([]);

  return (
    <div className={`relative min-h-screen flex items-center justify-center p-4 sm:p-8 font-sans transition-colors duration-500 ${dark ? 'bg-[#0B0D10]' : 'bg-gradient-to-b from-[#EAF0E4] via-[#F2F4EE] to-[#E4EAF0]'}`}>
      {/* Global theme toggle (outside the phone, works during onboarding too) */}
      <button
        onClick={toggleDark}
        aria-label="Toggle theme"
        className="fixed top-5 right-5 z-[100] w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/20 bg-white/10 text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] active:scale-95 transition-transform"
      >
        {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5 text-slate-700" />}
      </button>

      {/* Phone Device Mockup Container */}
      <div className={`${dark ? 'dark' : ''} phone-container z-10 w-full max-w-[400px] h-[100dvh] max-h-[880px] sm:h-[860px] relative overflow-hidden rounded-[36px] bg-brand-paper`}>

        {/* Dynamic-island / notch */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 h-7 w-28 bg-brand-onyx rounded-full z-50 shadow-inner"></div>

        <AnimatePresence mode="wait">
          {appState === 'brand_splash' && (
            <motion.div
              key="brand_splash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="h-full w-full absolute inset-0 bg-brand-paper"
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
              className="h-full w-full absolute inset-0 bg-brand-paper"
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
              className="h-full w-full absolute inset-0 bg-brand-paper"
            >
              <TennisBallInterests
                onComplete={(picked) => {
                  setInterests(picked);
                  setAppState('auto_join');
                }}
              />
            </motion.div>
          )}

          {appState === 'auto_join' && (
            <motion.div
              key="auto_join"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="h-full w-full absolute inset-0 bg-brand-paper"
            >
              <AutoJoinView
                interests={interests}
                onComplete={() => setAppState('main')}
              />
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
              <MainApp />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
