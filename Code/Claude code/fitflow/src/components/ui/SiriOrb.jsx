import { motion } from 'framer-motion';

/**
 * Siri-style animated voice orb.
 * States:
 *   - idle      → soft, slow shimmer (ambient listening)
 *   - active    → bright, rapid pulse (user is speaking to it)
 *   - speaking  → pulsing waves outward (assistant is talking)
 */
export default function SiriOrb({
  size = 88,
  state = 'idle',   // 'idle' | 'active' | 'speaking'
  color = '#0A84FF',
  onTap,
}) {
  const isActive = state === 'active';
  const isSpeaking = state === 'speaking';
  const scaleAnim = isActive
    ? { scale: [1, 1.08, 0.96, 1.04, 1] }
    : isSpeaking
      ? { scale: [1, 1.05, 1] }
      : { scale: [1, 1.02, 1] };
  const speed = isActive ? 0.9 : isSpeaking ? 0.7 : 2.4;

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Voice assistant"
      style={{
        background: 'transparent', border: 'none', padding: 0,
        cursor: onTap ? 'pointer' : 'default',
        width: size, height: size, position: 'relative',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {/* Outer halo rings — visible while speaking */}
      {(isSpeaking || isActive) && [0, 1, 2].map(i => (
        <motion.div
          key={i}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.45, ease: 'easeOut' }}
          style={{
            position: 'absolute', inset: 0,
            borderRadius: '50%',
            border: `1.5px solid ${color}`,
            opacity: 0.5,
          }}
        />
      ))}

      {/* Main orb */}
      <motion.div
        animate={scaleAnim}
        transition={{ duration: speed, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'relative',
          width: '100%', height: '100%',
          borderRadius: '50%',
          background: isActive
            ? `radial-gradient(circle at 30% 30%, #fff, ${color} 35%, #5E5CE6 75%, #BF5AF2 100%)`
            : isSpeaking
              ? `radial-gradient(circle at 30% 30%, #fff, ${color} 40%, #30D158 100%)`
              : `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), ${color}99 45%, #0A84FF55 100%)`,
          boxShadow: isActive
            ? `0 0 40px ${color}, 0 0 80px ${color}88, inset 0 0 24px rgba(255,255,255,0.4)`
            : isSpeaking
              ? `0 0 30px #30D158CC, inset 0 0 20px rgba(255,255,255,0.3)`
              : `0 0 18px ${color}66, inset 0 0 14px rgba(255,255,255,0.18)`,
          overflow: 'hidden',
        }}
      >
        {/* Inner shimmer — two offset blobs rotating */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: isActive ? 3 : 8, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: '15%',
            borderRadius: '50%',
            background: `conic-gradient(from 0deg, transparent, ${color}AA, transparent, #BF5AF2AA, transparent)`,
            filter: 'blur(6px)',
            mixBlendMode: 'screen',
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: isActive ? 4 : 12, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: '25%',
            borderRadius: '50%',
            background: `conic-gradient(from 90deg, transparent, #30D15888, transparent, #FF9F0A88, transparent)`,
            filter: 'blur(8px)',
            mixBlendMode: 'screen',
          }}
        />
      </motion.div>
    </button>
  );
}
