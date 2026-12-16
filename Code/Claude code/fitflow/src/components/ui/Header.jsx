import { useWorkoutStore } from '../../store/workoutStore';

export default function Header() {
  const currentScreen = useWorkoutStore((state) => state.currentScreen);
  const setScreen = useWorkoutStore((state) => state.setScreen);

  const screens = ['onboarding', 'workoutSelect', 'setup', 'workout', 'results'];
  const idx = screens.indexOf(currentScreen);
  const progress = ((idx + 1) / screens.length) * 100;

  const canGoBack = idx > 0 && currentScreen !== 'workout' && currentScreen !== 'results';

  const handleBack = () => {
    const prev = screens[idx - 1];
    if (prev) setScreen(prev);
  };

  return (
    <div style={{ marginBottom: '28px' }}>
      {/* Title bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        {canGoBack ? (
          <button
            onClick={handleBack}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#0A84FF', fontSize: '17px', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: '4px', padding: '0',
            }}
          >
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
              <path d="M8.5 1.5L2 8l6.5 6.5" stroke="#0A84FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
        ) : (
          <div />
        )}

        <span style={{
          fontSize: '17px', fontWeight: '600', letterSpacing: '-0.3px',
          background: 'linear-gradient(135deg, #0A84FF, #BF5AF2)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          ⚡ FitFlow
        </span>

        <div style={{ width: '60px' }} />
      </div>

      {/* Progress bar */}
      <div style={{ height: '3px', background: 'rgba(120,120,128,0.24)', borderRadius: '100px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #0A84FF, #BF5AF2)',
          borderRadius: '100px',
          transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  );
}
