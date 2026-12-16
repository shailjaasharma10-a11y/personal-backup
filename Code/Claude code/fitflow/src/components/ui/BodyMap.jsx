// SVG body silhouette with highlighted muscle regions
// Regions: head, shoulders, core, arms, hips, quads, hamstrings, calves, ankles, spine

const REGION_COLORS = {
  active: '#0A84FF',
  mild: 'rgba(10,132,255,0.35)',
  inactive: 'rgba(120,120,128,0.18)',
};

// Map region names to SVG path groups
const REGIONS = {
  head:        { d: 'M60,12 a18,18 0 1,1 0.001,0', label: 'Head' },
  shoulders:   { d: 'M28,48 Q60,38 92,48 L96,62 Q60,54 24,62 Z', label: 'Shoulders' },
  core:        { d: 'M36,62 Q60,58 84,62 L82,102 Q60,106 38,102 Z', label: 'Core' },
  hips:        { d: 'M34,102 Q60,110 86,102 L88,118 Q60,124 32,118 Z', label: 'Hips' },
  spine:       { d: 'M57,48 L57,110 Q60,112 63,110 L63,48 Q60,46 57,48 Z', label: 'Spine' },
  shoulders_l: { d: 'M12,48 Q28,46 28,58 L22,76 Q10,70 8,58 Z', label: 'Left Arm' },
  shoulders_r: { d: 'M108,48 Q92,46 92,58 L98,76 Q110,70 112,58 Z', label: 'Right Arm' },
  arms_l:      { d: 'M10,76 L22,76 L18,108 L6,108 Z', label: 'Left Forearm' },
  arms_r:      { d: 'M98,76 L110,76 L114,108 L102,108 Z', label: 'Right Forearm' },
  quads_l:     { d: 'M34,118 L56,118 L54,164 L32,162 Z', label: 'Left Quad' },
  quads_r:     { d: 'M64,118 L86,118 L88,162 L66,164 Z', label: 'Right Quad' },
  hamstrings:  { d: 'M32,162 L54,164 L52,192 L30,190 Z M66,164 L88,162 L90,190 L68,192 Z', label: 'Hamstrings' },
  calves:      { d: 'M30,190 L52,192 L50,224 L28,222 Z M68,192 L90,190 L92,222 L70,224 Z', label: 'Calves' },
  ankles:      { d: 'M28,222 L50,224 L50,234 L28,232 Z M70,224 L92,222 L92,232 L70,234 Z', label: 'Ankles' },
};

// Which regions each muscle group maps to
const MUSCLE_MAP = {
  shoulders:   ['shoulders', 'shoulders_l', 'shoulders_r'],
  core:        ['core', 'spine'],
  hips:        ['hips'],
  hamstrings:  ['hamstrings', 'quads_l', 'quads_r'],
  quads:       ['quads_l', 'quads_r'],
  calves:      ['calves'],
  ankles:      ['ankles'],
  spine:       ['spine', 'core'],
};

export default function BodyMap({ activeMuscles = [], accentColor = '#0A84FF', size = 140 }) {
  const activeRegions = new Set(
    activeMuscles.flatMap((m) => MUSCLE_MAP[m] || [])
  );

  const getColor = (regionKey) => {
    if (activeRegions.has(regionKey)) return accentColor;
    return REGION_COLORS.inactive;
  };

  const getOpacity = (regionKey) => {
    if (activeRegions.has(regionKey)) return 1;
    return 1;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg
        viewBox="0 0 120 244"
        width={size}
        height={size * (244 / 120)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: 'visible' }}
      >
        {/* Glow filter */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Head */}
        <ellipse cx="60" cy="14" rx="14" ry="14"
          fill={getColor('head')}
          opacity={getOpacity('head')}
          style={activeRegions.has('head') ? { animation: 'glowPulse 1.5s ease infinite', filter: 'url(#glow)' } : {}}
        />
        {/* Neck */}
        <rect x="55" y="28" width="10" height="10" rx="2"
          fill={REGION_COLORS.inactive} opacity="0.8"
        />
        {/* Shoulders */}
        <path d={REGIONS.shoulders.d}
          fill={getColor('shoulders')}
          opacity={getOpacity('shoulders')}
          style={activeRegions.has('shoulders') ? { animation: 'glowPulse 1.5s ease infinite' } : {}}
        />
        {/* Left upper arm */}
        <path d={REGIONS.shoulders_l.d}
          fill={getColor('shoulders_l')}
          opacity={getOpacity('shoulders_l')}
          style={activeRegions.has('shoulders_l') ? { animation: 'glowPulse 1.5s ease infinite' } : {}}
        />
        {/* Right upper arm */}
        <path d={REGIONS.shoulders_r.d}
          fill={getColor('shoulders_r')}
          opacity={getOpacity('shoulders_r')}
          style={activeRegions.has('shoulders_r') ? { animation: 'glowPulse 1.5s ease infinite' } : {}}
        />
        {/* Left forearm */}
        <path d={REGIONS.arms_l.d}
          fill={getColor('arms_l')}
          opacity={getOpacity('arms_l')}
        />
        {/* Right forearm */}
        <path d={REGIONS.arms_r.d}
          fill={getColor('arms_r')}
          opacity={getOpacity('arms_r')}
        />
        {/* Core / torso */}
        <path d={REGIONS.core.d}
          fill={getColor('core')}
          opacity={getOpacity('core')}
          style={activeRegions.has('core') ? { animation: 'glowPulse 1.5s ease infinite' } : {}}
        />
        {/* Spine */}
        <path d={REGIONS.spine.d}
          fill={getColor('spine')}
          opacity={getOpacity('spine')}
        />
        {/* Hips */}
        <path d={REGIONS.hips.d}
          fill={getColor('hips')}
          opacity={getOpacity('hips')}
          style={activeRegions.has('hips') ? { animation: 'glowPulse 1.5s ease infinite' } : {}}
        />
        {/* Left quad */}
        <path d={REGIONS.quads_l.d}
          fill={getColor('quads_l')}
          opacity={getOpacity('quads_l')}
        />
        {/* Right quad */}
        <path d={REGIONS.quads_r.d}
          fill={getColor('quads_r')}
          opacity={getOpacity('quads_r')}
        />
        {/* Hamstrings */}
        <path d={REGIONS.hamstrings.d}
          fill={getColor('hamstrings')}
          opacity={getOpacity('hamstrings')}
        />
        {/* Calves */}
        <path d={REGIONS.calves.d}
          fill={getColor('calves')}
          opacity={getOpacity('calves')}
        />
        {/* Ankles */}
        <path d={REGIONS.ankles.d}
          fill={getColor('ankles')}
          opacity={getOpacity('ankles')}
        />
      </svg>

      {/* Active muscle labels */}
      {activeMuscles.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center', maxWidth: '160px' }}>
          {activeMuscles.map((m) => (
            <span key={m} style={{
              fontSize: '10px',
              fontWeight: '600',
              color: accentColor,
              background: `${accentColor}18`,
              border: `1px solid ${accentColor}40`,
              borderRadius: '100px',
              padding: '2px 8px',
              textTransform: 'capitalize',
              letterSpacing: '0.2px',
            }}>
              {m}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
