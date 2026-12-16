import { useState } from 'react';
import SplashScreen from './components/SplashScreen';
import OnboardingCarouselScreen from './components/OnboardingCarouselScreen';
import AuthLandingScreen from './components/AuthLandingScreen';
import AuthEmailScreen from './components/AuthEmailScreen';
import OnboardingBallScreen from './components/OnboardingBallScreen';
import HomeFeedScreen from './components/HomeFeedScreen';
import type { Screen } from './types';

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [email, setEmail] = useState('');

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen onComplete={() => setScreen('onboarding_carousel')} />;
      case 'onboarding_carousel':
        return <OnboardingCarouselScreen onNext={() => setScreen('auth_landing')} />;
      case 'auth_landing':
        return <AuthLandingScreen onNext={() => setScreen('auth_email')} />;
      case 'auth_email':
        return <AuthEmailScreen onNext={(e) => { setEmail(e); setScreen('onboarding_ball'); }} />;
      case 'onboarding_ball':
        return <OnboardingBallScreen onNext={() => setScreen('home')} />;
      case 'home':
        return <HomeFeedScreen onNavigate={setScreen} />;
      default:
        return <HomeFeedScreen onNavigate={setScreen} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center sm:p-6 font-sans transition-colors duration-300 relative overflow-hidden">
      {/* Mobile Device Simulator Container */}
      <div className="w-full h-[100dvh] sm:h-[844px] sm:w-[390px] bg-white sm:rounded-[2.5rem] sm:shadow-2xl overflow-hidden relative border-[8px] border-gray-900 sm:border-solid border-none transition-colors duration-300">
        {renderScreen()}
      </div>
    </div>
  );
}

