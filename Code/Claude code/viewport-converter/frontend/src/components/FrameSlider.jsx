import React from 'react'

const QUICK_SETS = [375, 768, 1280]

export default function FrameSlider({ frameWidth, onChange, onQuickSet, disabled }) {
  const min = 320
  const max = 1600
  const pct = ((frameWidth - min) / (max - min)) * 100

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase">
        Frame Width
      </p>

      {/* Slider + value pill */}
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={min}
          max={max}
          step={10}
          value={frameWidth}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          style={{
            flex: 1,
            accentColor: '#1A6EFF',
            background: `linear-gradient(to right, #1A6EFF ${pct}%, #E5E5E3 ${pct}%)`,
            opacity: disabled ? 0.4 : 1,
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
        />
        <span
          className="shrink-0 text-[12px] font-medium"
          style={{
            background: '#EFF4FF',
            color: '#1A6EFF',
            borderRadius: 999,
            padding: '2px 8px',
          }}
        >
          {frameWidth}px
        </span>
      </div>

      {/* Quick-set buttons */}
      <div className="flex gap-1.5">
        {QUICK_SETS.map((w) => (
          <button
            key={w}
            onClick={() => !disabled && onQuickSet(w)}
            disabled={disabled}
            className="flex-1 text-[11px]"
            style={{
              height: 26,
              borderRadius: 6,
              border: frameWidth === w ? '1px solid #1A6EFF' : '1px solid #E5E5E3',
              background: frameWidth === w ? '#EFF4FF' : '#F5F5F3',
              color: frameWidth === w ? '#1A6EFF' : '#6B6B6B',
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.4 : 1,
              fontWeight: frameWidth === w ? 600 : 400,
              transition: 'all 0.15s',
            }}
          >
            {w}
          </button>
        ))}
      </div>
    </div>
  )
}
