import { motion } from 'framer-motion';
import { useWorkoutStore } from '../../store/workoutStore';
import Button from '../common/Button';

const levels = [
  { id: 'beginner',     emoji: '🌱', title: 'Beginner',     sub: 'New or returning after a break', color: '#30D158' },
  { id: 'intermediate', emoji: '🔥', title: 'Intermediate', sub: 'Regular activity, moderate intensity', color: '#FF9F0A' },
  { id: 'advanced',     emoji: '⚡', title: 'Advanced',     sub: 'Consistent high-intensity training', color: '#0A84FF' },
  { id: 'elite',        emoji: '🏆', title: 'Elite',        sub: 'Competitive or professional athlete', color: '#BF5AF2' },
];

export default function Onboarding() {
  const fitnessLevel = useWorkoutStore((state) => state.fitnessLevel);
  const setFitnessLevel = useWorkoutStore((state) => state.setFitnessLevel);
  const setScreen = useWorkoutStore((state) => state.setScreen);

  const selected = levels.find((l) => l.id === fitnessLevel);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
        <p style={{ fontSize: '13px', fontWeight: '600', color: '#0A84FF', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' }}>
          Welcome
        </p>
        <h1 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px', color: '#fff', marginBottom: '6px' }}>
          What's your fitness level?
        </h1>
        <p style={{ fontSize: '15px', color: 'rgba(235,235,245,0.6)', marginBottom: '24px' }}>
          We'll personalize your workouts and AI coaching to match you.
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
        {levels.map((level, i) => (
          <div key={level.id}>
            <button
              onClick={() => setFitnessLevel(level.id)}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 16px',
                background: fitnessLevel === level.id ? `${level.color}15` : '#1C1C1E',
                border: fitnessLevel === level.id ? `1.5px solid ${level.color}` : '1.5px solid rgba(84,84,88,0.4)',
                borderRadius: '14px',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: `${level.color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px',
                }}>
                  {level.emoji}
                </span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#fff', letterSpacing: '-0.2px' }}>
                    {level.title}
                  </div>
                  <div style={{ fontSize: '13px', color: 'rgba(235,235,245,0.5)', marginTop: '1px' }}>
                    {level.sub}
                  </div>
                </div>
              </div>
              <div style={{
                width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                border: fitnessLevel === level.id ? 'none' : '2px solid rgba(120,120,128,0.4)',
                background: fitnessLevel === level.id ? level.color : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.18s ease',
              }}>
                {fitnessLevel === level.id && (
                  <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                    <path d="M1 4L4 7.5L10 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </button>
          </div>
        ))}
      </div>

      <Button
        variant="primary"
        disabled={!fitnessLevel}
        onClick={() => setScreen('workoutSelect')}
        color={selected?.color || '#0A84FF'}
        style={{ width: '100%' }}
      >
        Continue
      </Button>
    </div>
  );
}
