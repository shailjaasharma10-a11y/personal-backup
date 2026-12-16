import { motion } from 'framer-motion';

/**
 * High-fidelity SVG demo of the current exercise.
 * Each demo has: anatomically-grounded stick body, motion trails, glow filters,
 * and a continuous loop matching the actual rep cadence.
 */
export default function ExerciseDemo({ exerciseName, color = '#0A84FF', size = 120 }) {
  const name = (exerciseName || '').toLowerCase();

  if (name.includes('neck')) return <NeckRotationDemo size={size} color={color} />;
  if (name.includes('hip circle')) return <HipCircleDemo size={size} color={color} />;
  if (name.includes('arm circle')) return <ArmCircleDemo size={size} color={color} />;
  if (name.includes('shoulder roll')) return <ShoulderRollDemo size={size} color={color} />;
  if (name.includes('lateral lunge')) return <LateralLungeDemo size={size} color={color} />;
  if (name.includes('thoracic') || name.includes('twist')) return <TwistDemo size={size} color={color} />;
  if (name.includes('jumping jack')) return <JumpingJackDemo size={size} color={color} />;
  if (name.includes('cat-cow') || name.includes('cat cow')) return <CatCowDemo size={size} color={color} />;
  if (name.includes('ankle circle')) return <AnkleCircleDemo size={size} color={color} />;
  if (name.includes('high knee') || name.includes('march')) return <HighKneesDemo size={size} color={color} />;
  if (name.includes('butt kick')) return <ButtKickDemo size={size} color={color} />;
  return <GenericDemo size={size} color={color} />;
}

// ── Shared assets ──────────────────────────────────────────
const BODY = 'rgba(235,235,245,0.18)';
const BONE = 'rgba(235,235,245,0.55)';

function Defs({ id, color }) {
  return (
    <defs>
      <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.8" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity="1" />
        <stop offset="100%" stopColor={color} stopOpacity="0.4" />
      </linearGradient>
      <radialGradient id={`rg-${id}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={color} stopOpacity="0.25" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Frame({ size, id, color, children, bgPulse = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ display: 'block', borderRadius: '12px' }}>
      <Defs id={id} color={color} />
      {bgPulse && (
        <motion.circle
          cx="60" cy="60" r="50" fill={`url(#rg-${id})`}
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {children}
    </svg>
  );
}

// Realistic stick body with rounded joints
function StickBody({ opacity = 0.45 }) {
  return (
    <g opacity={opacity} stroke={BONE} strokeWidth="2.4" strokeLinecap="round" fill="none">
      <circle cx="60" cy="24" r="9" fill={BODY} stroke={BONE} />
      <line x1="60" y1="33" x2="60" y2="72" />
      <line x1="60" y1="42" x2="42" y2="62" />
      <line x1="60" y1="42" x2="78" y2="62" />
      <line x1="60" y1="72" x2="48" y2="100" />
      <line x1="60" y1="72" x2="72" y2="100" />
      <circle cx="42" cy="62" r="2.2" fill={BONE} stroke="none" />
      <circle cx="78" cy="62" r="2.2" fill={BONE} stroke="none" />
      <circle cx="48" cy="100" r="2.2" fill={BONE} stroke="none" />
      <circle cx="72" cy="100" r="2.2" fill={BONE} stroke="none" />
    </g>
  );
}

// ── Demos ──────────────────────────────────────────────────

function NeckRotationDemo({ size, color }) {
  return (
    <Frame size={size} id="neck" color={color}>
      <StickBody opacity={0.35} />
      {/* Shoulders highlight */}
      <line x1="42" y1="42" x2="78" y2="42" stroke={BONE} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      {/* Rotation arc */}
      <path d="M 38 24 A 22 9 0 0 1 82 24" stroke={`${color}55`} strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
      {/* Animated head */}
      <motion.g
        animate={{ x: [-10, 0, 10, 0, -10] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        filter="url(#glow-neck)"
      >
        <circle cx="60" cy="24" r="10" fill={`url(#grad-neck)`} stroke={color} strokeWidth="1.5" />
        {/* Nose marker */}
        <circle cx="60" cy="24" r="2.5" fill="#fff" />
        {/* Eyes */}
        <circle cx="56" cy="22" r="1" fill={color} />
        <circle cx="64" cy="22" r="1" fill={color} />
      </motion.g>
      {/* Trailing arrow indicators */}
      <motion.g
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0 }}
      >
        <path d="M 32 16 L 28 24 L 32 32" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
      </motion.g>
      <motion.g
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      >
        <path d="M 88 16 L 92 24 L 88 32" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
      </motion.g>
    </Frame>
  );
}

function HipCircleDemo({ size, color }) {
  // Generate orbit dots that fade as they trail
  const trail = Array.from({ length: 8 }).map((_, i) => i);
  return (
    <Frame size={size} id="hip" color={color}>
      <StickBody opacity={0.4} />
      {/* Orbit path */}
      <ellipse cx="60" cy="70" rx="14" ry="10" stroke={`${color}55`} strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
      {/* Hip belt highlight */}
      <motion.g
        animate={{
          x: [14, 0, -14, 0, 14],
          y: [0, 10, 0, -10, 0],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        filter="url(#glow-hip)"
      >
        <rect x="48" y="66" width="24" height="8" rx="4" fill={`url(#grad-hip)`} />
        <circle cx="60" cy="70" r="3" fill="#fff" />
      </motion.g>
      {/* Trail dots */}
      {trail.map(i => (
        <motion.circle
          key={i} r="2" fill={color}
          animate={{
            cx: [74, 60, 46, 60, 74],
            cy: [70, 80, 70, 60, 70],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
            delay: -i * 0.12,
          }}
        />
      ))}
    </Frame>
  );
}

function ArmCircleDemo({ size, color }) {
  return (
    <Frame size={size} id="arm" color={color}>
      <StickBody opacity={0.4} />
      {/* Animated raised arm sweeping */}
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '78px 42px' }}
      >
        <line x1="78" y1="42" x2="78" y2="22" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow-arm)" />
        <circle cx="78" cy="22" r="4" fill={`url(#grad-arm)`} stroke={color} strokeWidth="1.5" filter="url(#glow-arm)" />
      </motion.g>
      {/* Trailing afterimage */}
      {[0, 1, 2, 3].map(i => (
        <motion.circle
          key={i} r="2.5" fill={color}
          animate={{
            cx: [78 + 20 * Math.cos(0), 78, 78 - 20, 78],
            cy: [42, 22, 42, 62],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: 'linear',
            delay: -i * 0.18,
          }}
        />
      ))}
      <circle cx="78" cy="42" r="20" stroke={`${color}40`} strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
    </Frame>
  );
}

function ShoulderRollDemo({ size, color }) {
  return (
    <Frame size={size} id="shoulder" color={color}>
      <StickBody opacity={0.35} />
      {/* Animated shoulders */}
      <motion.g
        animate={{ y: [0, -6, 0, 3, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        filter="url(#glow-shoulder)"
      >
        <line x1="42" y1="42" x2="78" y2="42" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="42" cy="42" r="5" fill={`url(#grad-shoulder)`} />
        <circle cx="78" cy="42" r="5" fill={`url(#grad-shoulder)`} />
      </motion.g>
      {/* Circular motion arrows on each shoulder */}
      {[42, 78].map((cx, i) => (
        <motion.path
          key={i}
          d={`M ${cx - 7} 42 A 7 7 0 1 1 ${cx + 7} 42`}
          stroke={`${color}66`} strokeWidth="1.5" fill="none"
          strokeDasharray="3 2"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: `${cx}px 42px` }}
        />
      ))}
    </Frame>
  );
}

function LateralLungeDemo({ size, color }) {
  return (
    <Frame size={size} id="lunge" color={color}>
      <StickBody opacity={0.3} />
      {/* Animated lower body swaying side to side */}
      <motion.g
        animate={{ x: [-16, 0, 16, 0, -16] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        filter="url(#glow-lunge)"
      >
        <line x1="60" y1="72" x2="48" y2="100" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="72" x2="72" y2="100" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="48" cy="100" r="3" fill={`url(#grad-lunge)`} />
        <circle cx="72" cy="100" r="3" fill={`url(#grad-lunge)`} />
        <rect x="50" y="68" width="20" height="6" rx="3" fill={color} opacity="0.7" />
      </motion.g>
      {/* Floor */}
      <line x1="20" y1="104" x2="100" y2="104" stroke={BONE} strokeWidth="1" opacity="0.3" />
      {/* Direction arrows */}
      <motion.path
        d="M 16 90 L 10 96 L 16 102"
        stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M 104 90 L 110 96 L 104 102"
        stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      />
    </Frame>
  );
}

function TwistDemo({ size, color }) {
  return (
    <Frame size={size} id="twist" color={color}>
      <StickBody opacity={0.3} />
      {/* Hips stay still */}
      <line x1="50" y1="72" x2="70" y2="72" stroke={BONE} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      {/* Animated upper body rotating */}
      <motion.g
        animate={{ rotateY: [0, 60, 0, -60, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 50px', transformStyle: 'preserve-3d' }}
        filter="url(#glow-twist)"
      >
        <line x1="42" y1="42" x2="78" y2="42" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="42" cy="42" r="4.5" fill={`url(#grad-twist)`} />
        <circle cx="78" cy="42" r="4.5" fill={`url(#grad-twist)`} />
        {/* Crossed arms */}
        <line x1="42" y1="42" x2="60" y2="56" stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        <line x1="78" y1="42" x2="60" y2="56" stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      </motion.g>
      {/* Curved rotation arrows */}
      <motion.path
        d="M 30 36 Q 60 14, 90 36"
        stroke={`${color}55`} strokeWidth="1.5" fill="none" strokeDasharray="3 3"
        animate={{ opacity: [0.3, 0.9, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </Frame>
  );
}

function JumpingJackDemo({ size, color }) {
  return (
    <Frame size={size} id="jack" color={color}>
      {/* Head + torso */}
      <circle cx="60" cy="24" r="8" fill={BODY} stroke={BONE} strokeWidth="2" />
      <line x1="60" y1="32" x2="60" y2="72" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" />

      {/* Arms */}
      <motion.g
        animate={{ rotate: [-50, 130] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 42px' }}
        filter="url(#glow-jack)"
      >
        <line x1="60" y1="42" x2="40" y2="62" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="62" r="3" fill={`url(#grad-jack)`} />
      </motion.g>
      <motion.g
        animate={{ rotate: [50, -130] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 42px' }}
        filter="url(#glow-jack)"
      >
        <line x1="60" y1="42" x2="80" y2="62" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="62" r="3" fill={`url(#grad-jack)`} />
      </motion.g>

      {/* Legs */}
      <motion.line
        x1="60" y1="72" stroke={color} strokeWidth="3" strokeLinecap="round"
        animate={{ x2: [54, 42, 54], y2: [100, 104, 100] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-jack)"
      />
      <motion.line
        x1="60" y1="72" stroke={color} strokeWidth="3" strokeLinecap="round"
        animate={{ x2: [66, 78, 66], y2: [100, 104, 100] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-jack)"
      />

      {/* Ground impact ripple */}
      <motion.ellipse
        cx="60" cy="106" rx="20" ry="2" fill={`${color}66`}
        animate={{ scale: [0.6, 1, 0.6], opacity: [0, 0.5, 0] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 106px' }}
      />
    </Frame>
  );
}

function CatCowDemo({ size, color }) {
  return (
    <Frame size={size} id="cat" color={color}>
      {/* Floor */}
      <line x1="14" y1="98" x2="106" y2="98" stroke={BONE} strokeWidth="1" opacity="0.3" />
      {/* Front legs */}
      <line x1="32" y1="60" x2="32" y2="98" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <line x1="40" y1="60" x2="40" y2="98" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      {/* Back legs */}
      <line x1="80" y1="60" x2="80" y2="98" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <line x1="88" y1="60" x2="88" y2="98" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />

      {/* Animated spine */}
      <motion.path
        stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none"
        animate={{
          d: [
            'M 30 60 Q 60 42, 90 60', // cow (arched down)
            'M 30 60 Q 60 78, 90 60', // cat (rounded up)
          ],
        }}
        transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-cat)"
      />
      {/* Head */}
      <motion.circle
        cx="92" r="6" fill={`url(#grad-cat)`} stroke={color} strokeWidth="1.5"
        animate={{ cy: [58, 62] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-cat)"
      />
      {/* Ear */}
      <motion.path
        stroke={color} strokeWidth="1.5" fill={color}
        animate={{ d: ['M 90 53 L 92 49 L 95 53 Z', 'M 90 57 L 92 53 L 95 57 Z'] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
      />
      {/* Breath direction indicator */}
      <motion.text
        x="60" y="22" textAnchor="middle"
        fontSize="9" fontWeight="700" fill={`${color}cc`}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        Inhale → Exhale
      </motion.text>
    </Frame>
  );
}

function AnkleCircleDemo({ size, color }) {
  return (
    <Frame size={size} id="ankle" color={color}>
      {/* Leg */}
      <line x1="60" y1="22" x2="60" y2="74" stroke={BONE} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <circle cx="60" cy="74" r="3.5" fill={BONE} opacity="0.6" />
      {/* Orbit path */}
      <ellipse cx="60" cy="90" rx="14" ry="8" stroke={`${color}55`} strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
      {/* Animated foot */}
      <motion.g
        animate={{
          x: [14, 0, -14, 0, 14],
          y: [0, 8, 0, -8, 0],
        }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
        filter="url(#glow-ankle)"
      >
        <ellipse cx="60" cy="90" rx="6" ry="3.5" fill={`url(#grad-ankle)`} stroke={color} strokeWidth="1.5" />
        <line x1="60" y1="74" x2="60" y2="90" stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      </motion.g>
      {/* Trail */}
      {[0, 1, 2, 3].map(i => (
        <motion.circle
          key={i} r="1.8" fill={color}
          animate={{
            cx: [74, 60, 46, 60, 74],
            cy: [90, 98, 90, 82, 90],
            opacity: [0, 0.5, 0],
          }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'linear', delay: -i * 0.2 }}
        />
      ))}
    </Frame>
  );
}

function HighKneesDemo({ size, color }) {
  return (
    <Frame size={size} id="hk" color={color}>
      <circle cx="60" cy="24" r="8" fill={BODY} stroke={BONE} strokeWidth="2" />
      <line x1="60" y1="32" x2="60" y2="64" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" />
      {/* Arms pumping */}
      <motion.line
        x1="60" y1="42" stroke={color} strokeWidth="2.5" strokeLinecap="round"
        animate={{ x2: [44, 50, 44], y2: [62, 38, 62] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-hk)"
      />
      <motion.line
        x1="60" y1="42" stroke={color} strokeWidth="2.5" strokeLinecap="round"
        animate={{ x2: [76, 70, 76], y2: [38, 62, 38] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-hk)"
      />
      {/* Legs — knee marker (bent up) */}
      <motion.g
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
      >
        <line x1="60" y1="64" x2="46" y2="62" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow-hk)" />
        <line x1="46" y1="62" x2="50" y2="86" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow-hk)" />
      </motion.g>
      <motion.line
        x1="60" y1="64" x2="68" y2="100" stroke={color} strokeWidth="3" strokeLinecap="round"
        animate={{ opacity: [1, 0.5, 1] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
        filter="url(#glow-hk)"
      />
      <motion.g
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
      >
        <line x1="60" y1="64" x2="74" y2="62" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow-hk)" />
        <line x1="74" y1="62" x2="70" y2="86" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow-hk)" />
      </motion.g>
      <line x1="20" y1="104" x2="100" y2="104" stroke={BONE} strokeWidth="1" opacity="0.3" />
    </Frame>
  );
}

function ButtKickDemo({ size, color }) {
  return (
    <Frame size={size} id="bk" color={color}>
      <circle cx="60" cy="24" r="8" fill={BODY} stroke={BONE} strokeWidth="2" />
      <line x1="60" y1="32" x2="60" y2="68" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="60" y1="42" x2="44" y2="60" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      <line x1="60" y1="42" x2="76" y2="60" stroke={BONE} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      {/* Leg flipping up */}
      <motion.path
        stroke={color} strokeWidth="3" strokeLinecap="round" fill="none"
        animate={{ d: ['M 60 68 L 50 100', 'M 60 68 Q 48 80, 55 68'] }}
        transition={{ duration: 0.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-bk)"
      />
      <motion.path
        stroke={color} strokeWidth="3" strokeLinecap="round" fill="none"
        animate={{ d: ['M 60 68 Q 72 80, 65 68', 'M 60 68 L 70 100'] }}
        transition={{ duration: 0.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        filter="url(#glow-bk)"
      />
      <line x1="20" y1="104" x2="100" y2="104" stroke={BONE} strokeWidth="1" opacity="0.3" />
    </Frame>
  );
}

function GenericDemo({ size, color }) {
  return (
    <Frame size={size} id="gen" color={color}>
      <StickBody opacity={0.65} />
      <motion.circle
        cx="60" cy="60" r="28" stroke={color} strokeWidth="2" fill="none"
        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.3, 0.9, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 60px' }}
        filter="url(#glow-gen)"
      />
    </Frame>
  );
}
