import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import SplashScreen from './components/SplashScreen';
import OnboardingCarouselScreen from './components/OnboardingCarouselScreen';
import AuthLandingScreen from './components/AuthLandingScreen';
import AuthEmailScreen from './components/AuthEmailScreen';
import OnboardingBallScreen from './components/OnboardingBallScreen';
import HomeFeedScreen from './components/HomeFeedScreen';
import ExploreScreen from './components/ExploreScreen';
import MessagesScreen from './components/MessagesScreen';
import ProfileScreen from './components/ProfileScreen';
import CommunityDetailScreen from './components/CommunityDetailScreen';
import EventDetailScreen from './components/EventDetailScreen';
import ChallengeDetailScreen from './components/ChallengeDetailScreen';
import type { Screen } from './types';

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [params, setParams] = useState<any>(null);
  const [stack, setStack] = useState<{ screen: Screen; params: any }[]>([]);
  const [, setEmail] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [dark, setDark] = useState(false);

  const navigate = (next: Screen, nextParams?: any) => {
    setStack((s) => [...s, { screen, params }]);
    setParams(nextParams ?? null);
    setScreen(next);
  };

  const back = () => {
    setStack((s) => {
      if (s.length === 0) return s;
      const prev = s[s.length - 1];
      setScreen(prev.screen);
      setParams(prev.params);
      return s.slice(0, -1);
    });
  };

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen onComplete={() => navigate('onboarding_carousel')} />;
      case 'onboarding_carousel':
        return <OnboardingCarouselScreen onNext={() => navigate('auth_landing')} />;
      case 'auth_landing':
        return <AuthLandingScreen onNext={() => navigate('auth_email')} />;
      case 'auth_email':
        return <AuthEmailScreen onNext={(e) => { setEmail(e); navigate('onboarding_ball'); }} />;
      case 'onboarding_ball':
        return <OnboardingBallScreen onNext={(picked) => { setInterests(picked); setStack([]); setScreen('home'); }} />;
      case 'home':
        return <HomeFeedScreen navigate={navigate} interests={interests} />;
      case 'explore':
        return <ExploreScreen navigate={navigate} back={back} />;
      case 'messages':
        return <MessagesScreen navigate={navigate} back={back} />;
      case 'profile':
        return <ProfileScreen navigate={navigate} back={back} person={params} />;
      case 'community':
        return <CommunityDetailScreen community={params} navigate={navigate} back={back} />;
      case 'event':
        return <EventDetailScreen event={params} navigate={navigate} back={back} />;
      case 'challenge':
        return <ChallengeDetailScreen challenge={params} navigate={navigate} back={back} />;
      default:
        return <HomeFeedScreen navigate={navigate} interests={interests} />;
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center sm:p-6 font-sans transition-colors duration-300 relative overflow-hidden ${dark ? 'bg-[#0C0F09]' : 'bg-gray-100'}`}>
      {/* Light / Dark toggle — lives OUTSIDE the phone frame */}
      <button
        onClick={() => setDark((d) => !d)}
        aria-label="Toggle dark mode"
        className={`fixed top-5 right-5 z-50 flex items-center gap-2 h-11 pl-3 pr-4 rounded-full text-[13px] font-bold shadow-lg active:scale-95 transition-colors ${dark ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'}`}
      >
        {dark ? <Sun size={17} className="text-[var(--color-brand-lime)]" /> : <Moon size={17} className="text-[var(--color-brand-lime)]" />}
        {dark ? 'Light' : 'Dark'}
      </button>

      {/* Mobile Device Simulator Container */}
      <div className={`${dark ? 'dark ' : ''}w-full h-[100dvh] sm:h-[844px] sm:w-[390px] bg-white sm:rounded-[2.5rem] sm:shadow-2xl overflow-hidden relative border-[8px] border-gray-900 sm:border-solid border-none transition-colors duration-300`}>
        {renderScreen()}
      </div>
    </div>
  );
}
