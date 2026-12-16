import { motion } from 'framer-motion';

/**
 * Live "this is what we see right now" strip.
 * Shows: tracking activity dot, current detected state for the exercise,
 * and a confidence pulse.
 */
export default function RecordingStatus({ exerciseName, trackerState, poseScore, color = '#0A84FF' }) {
  const name = (exerciseName || '').toLowerCase();
  const tracked = poseScore !== null && poseScore !== undefined;

  return (
    <div style={{
      background: '#1C1C1E',
      border: `1px solid ${tracked ? color + '55' : 'rgba(84,84,88,0.3)'}`,
      borderRadius: '14px',
      padding: '10px 14px',
      marginBottom: '10px',
      display: 'flex', alignItems: 'center', gap: '12px',
    }}>
      {/* Live recording dot */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <motion.div
          animate={{ opacity: tracked ? [0.4, 1, 0.4] : 0.3, scale: tracked ? [1, 1.2, 1] : 1 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: tracked ? '#FF453A' : 'rgba(120,120,128,0.5)',
            boxShadow: tracked ? '0 0 8px #FF453A' : 'none',
          }}
        />
        <span style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '0.6px', color: tracked ? '#fff' : 'rgba(235,235,245,0.4)' }}>
          {tracked ? 'TRACKING' : 'WAITING'}
        </span>
      </div>

      <div style={{ flex: 1, height: '20px', width: '1px', background: 'rgba(84,84,88,0.4)' }} />

      {/* Exercise-specific state */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <ExerciseState name={name} state={trackerState} color={color} tracked={tracked} />
      </div>
    </div>
  );
}

function ExerciseState({ name, state, color, tracked }) {
  if (!tracked) {
    return <span style={{ fontSize: '12px', color: 'rgba(235,235,245,0.4)' }}>Step into frame…</span>;
  }

  if (name.includes('neck') || name.includes('twist') || name.includes('thoracic') || name.includes('lateral lunge')) {
    return <SideIndicator side={state?.side} color={color} />;
  }
  if (name.includes('hip circle') || name.includes('arm circle')) {
    return <QuadrantIndicator quadrantsHit={state?.quadrantsHit || 0} color={color} />;
  }
  if (name.includes('jumping jack') || name.includes('shoulder roll') || name.includes('cat')) {
    return <PhaseIndicator phase={state?.phase} color={color} labels={phaseLabels(name)} />;
  }
  return (
    <span style={{ fontSize: '12px', fontWeight: '600', color: '#fff' }}>
      Recording movement
    </span>
  );
}

function phaseLabels(name) {
  if (name.includes('jumping jack')) return { up: 'Arms up', down: 'Arms down' };
  if (name.includes('shoulder roll')) return { lifted: 'Lifted', dropped: 'Dropped' };
  if (name.includes('cat')) return { arched: 'Arched (cow)', rounded: 'Rounded (cat)' };
  return {};
}

function SideIndicator({ side, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <span style={{
        fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px',
        padding: '3px 8px', borderRadius: '100px',
        background: side === 'left' ? color : 'rgba(120,120,128,0.18)',
        color: side === 'left' ? '#fff' : 'rgba(235,235,245,0.5)',
        transition: 'all 0.15s',
      }}>← LEFT</span>
      <span style={{
        fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px',
        padding: '3px 8px', borderRadius: '100px',
        background: side === 'right' ? color : 'rgba(120,120,128,0.18)',
        color: side === 'right' ? '#fff' : 'rgba(235,235,245,0.5)',
        transition: 'all 0.15s',
      }}>RIGHT →</span>
    </div>
  );
}

function QuadrantIndicator({ quadrantsHit, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(235,235,245,0.5)', letterSpacing: '0.4px' }}>ROTATION</span>
      <div style={{ display: 'flex', gap: '3px' }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: i < quadrantsHit ? color : 'rgba(120,120,128,0.25)',
            transition: 'all 0.15s',
            boxShadow: i < quadrantsHit ? `0 0 6px ${color}99` : 'none',
          }} />
        ))}
      </div>
    </div>
  );
}

function PhaseIndicator({ phase, color, labels }) {
  const keys = Object.keys(labels);
  if (keys.length === 0) {
    return <span style={{ fontSize: '12px', color: '#fff' }}>{phase || 'Ready'}</span>;
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      {keys.map(k => (
        <span key={k} style={{
          fontSize: '11px', fontWeight: '700', letterSpacing: '0.4px',
          padding: '3px 8px', borderRadius: '100px',
          background: phase === k ? color : 'rgba(120,120,128,0.18)',
          color: phase === k ? '#fff' : 'rgba(235,235,245,0.5)',
          transition: 'all 0.15s',
        }}>{labels[k]}</span>
      ))}
    </div>
  );
}
