import { motion, AnimatePresence } from 'framer-motion';
import { useWorkoutStore } from '../../store/workoutStore';
import Card from '../common/Card';
import Button from '../common/Button';
import BodyMap from '../ui/BodyMap';
import { workoutData } from '../../utils/tokens';

export default function WorkoutSelect() {
  const workoutType = useWorkoutStore((state) => state.workoutType);
  const setWorkoutType = useWorkoutStore((state) => state.setWorkoutType);
  const setScreen = useWorkoutStore((state) => state.setScreen);

  const selected = workoutType ? workoutData[workoutType] : null;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
        <p style={{ fontSize: '13px', fontWeight: '600', color: '#0A84FF', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' }}>
          Today's Session
        </p>
        <h1 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '-0.5px', color: '#fff', marginBottom: '6px' }}>
          Choose a workout
        </h1>
        <p style={{ fontSize: '15px', color: 'rgba(235,235,245,0.6)', marginBottom: '20px' }}>
          AI form coaching included with every session.
        </p>
      </motion.div>

      {/* Workout type cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        {Object.entries(workoutData).map(([id, w], i) => (
          <div key={id}>
            <Card
              selected={workoutType === id}
              accentColor={w.color}
              onClick={() => setWorkoutType(id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    background: `${w.color}20`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '22px', flexShrink: 0,
                  }}>
                    {w.emoji}
                  </div>
                  <div>
                    <div style={{ fontSize: '17px', fontWeight: '600', letterSpacing: '-0.3px', color: '#fff', marginBottom: '2px' }}>
                      {w.label}
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(235,235,245,0.5)' }}>
                      {w.duration} · {w.tagline}
                    </div>
                  </div>
                </div>
                <div style={{
                  width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                  border: workoutType === id ? `none` : '2px solid rgba(120,120,128,0.4)',
                  background: workoutType === id ? w.color : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}>
                  {workoutType === id && (
                    <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                      <path d="M1 4L4 7.5L10 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Selected workout detail panel */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={workoutType}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            style={{
              background: '#1C1C1E',
              border: '1px solid rgba(84,84,88,0.4)',
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: '20px',
            }}
          >
            {/* Header strip */}
            <div style={{
              padding: '16px 18px 12px',
              background: `${selected.color}12`,
              borderBottom: '1px solid rgba(84,84,88,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontSize: '13px', color: selected.color, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                  Workout Plan
                </div>
                <div style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.4px', color: '#fff' }}>
                  {selected.emoji} {selected.label}
                </div>
              </div>
              <BodyMap activeMuscles={selected.muscles} accentColor={selected.color} size={64} />
            </div>

            {/* Exercise list */}
            <div style={{ padding: '4px 0' }}>
              {selected.exercises.map((ex, i) => (
                <div key={i}>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 18px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '18px', width: '26px', textAlign: 'center' }}>{ex.icon}</span>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: '500', color: '#fff', letterSpacing: '-0.2px' }}>
                          {ex.name}
                        </div>
                        <div style={{ fontSize: '13px', color: 'rgba(235,235,245,0.45)', marginTop: '1px' }}>
                          {ex.sets}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '13px', color: selected.color, fontWeight: '500' }}>
                      #{i + 1}
                    </span>
                  </div>
                  {i < selected.exercises.length - 1 && (
                    <div style={{ height: '0.5px', background: 'rgba(84,84,88,0.4)', marginLeft: '56px' }} />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        variant="primary"
        disabled={!workoutType}
        onClick={() => setScreen('setup')}
        color={selected?.color || '#0A84FF'}
        style={{ width: '100%' }}
      >
        Start {selected ? selected.label : 'Workout'} →
      </Button>
    </div>
  );
}
