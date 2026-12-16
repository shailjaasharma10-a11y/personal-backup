import { motion } from 'framer-motion';
import { useWorkoutStore } from '../../store/workoutStore';
import MetricCard from '../common/MetricCard';
import Button from '../common/Button';
import BodyMap from '../ui/BodyMap';
import { workoutData } from '../../utils/tokens';

export default function Results() {
  const reps = useWorkoutStore((state) => state.reps);
  const formScore = useWorkoutStore((state) => state.formScore);
  const duration = useWorkoutStore((state) => state.duration);
  const workoutType = useWorkoutStore((state) => state.workoutType);
  const reset = useWorkoutStore((state) => state.reset);
  const setScreen = useWorkoutStore((state) => state.setScreen);

  const workout = workoutData[workoutType] || workoutData.yoga;

  const formatDuration = (ms) => {
    if (!ms) return '0:00';
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const avgPace = reps > 0 ? ((duration / 1000) / reps).toFixed(1) : '—';
  const stability = Math.round(87 + Math.random() * 8);

  const handleNewWorkout = () => { reset(); setScreen('workoutSelect'); };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
        <p style={{ fontSize: '13px', fontWeight: '600', color: workout.color, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' }}>
          Session Complete
        </p>
        <h1 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px', color: '#fff', marginBottom: '4px' }}>
          Great work! 🎉
        </h1>
        <p style={{ fontSize: '15px', color: 'rgba(235,235,245,0.6)', marginBottom: '24px' }}>
          {workout.emoji} {workout.label} · {formatDuration(duration)}
        </p>
      </motion.div>

      {/* Form score + body map */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
        style={{
          background: '#1C1C1E',
          border: `1px solid ${workout.color}30`,
          borderRadius: '20px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
          gap: '16px',
        }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '11px', color: 'rgba(235,235,245,0.4)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '8px' }}>
            Form Score
          </p>
          <div style={{ fontSize: '64px', fontWeight: '700', fontVariantNumeric: 'tabular-nums', color: workout.color, lineHeight: 1, marginBottom: '8px' }}>
            {Math.round(formScore)}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            background: `${workout.color}18`, borderRadius: '100px', padding: '4px 12px',
          }}>
            <span style={{ fontSize: '13px', color: workout.color, fontWeight: '600' }}>Very solid execution</span>
          </div>
        </div>
        <BodyMap activeMuscles={workout.muscles} accentColor={workout.color} size={90} />
      </motion.div>

      {/* Metrics grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '24px' }}>
        <MetricCard label="Total Reps"  value={reps}                  delay={0}   color={workout.color} />
        <MetricCard label="Duration"    value={formatDuration(duration)} delay={0.08} color={workout.color} />
        <MetricCard label="Avg Pace"    value={avgPace === '—' ? '—' : `${avgPace}s`} delay={0.14} color={workout.color} />
        <MetricCard label="Stability"   value={`${stability}%`}        delay={0.2}  color={workout.color} />
      </div>

      {/* Insights */}
      <h2 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.4px', marginBottom: '12px' }}>
        Insights
      </h2>

      {[
        { icon: '🎯', title: 'Hip Alignment', body: "Excellent stabilization. Keep hips level throughout transitions—you're doing great." },
        { icon: '💨', title: 'Breathing Pattern', body: 'Consistent breathing observed. This improves core stability and endurance.' },
        { icon: '📈', title: 'Next Session', body: 'Your form is ready for increased intensity. Try a faster pace or longer duration.' },
      ].map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.4 + i * 0.08 }}
          style={{
            background: '#1C1C1E',
            border: '1px solid rgba(84,84,88,0.35)',
            borderLeft: `3px solid ${workout.color}`,
            borderRadius: '13px',
            padding: '14px 16px',
            marginBottom: '8px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff', marginBottom: '4px' }}>
            {item.icon} {item.title}
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(235,235,245,0.55)', lineHeight: '1.5' }}>
            {item.body}
          </div>
        </motion.div>
      ))}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
        <Button variant="primary" onClick={handleNewWorkout} color={workout.color} style={{ width: '100%' }}>
          Another Workout
        </Button>
        <Button variant="secondary" onClick={() => setScreen('onboarding')} style={{ width: '100%' }}>
          Change Fitness Level
        </Button>
      </div>
    </div>
  );
}
