import React from 'react'

const OPTIONS = [
  { value: 'mweb', label: 'Mobile' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'dweb', label: 'Desktop' },
]

export default function TargetSelector({ detectedType, targetType, onSelect, disabled }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase">
        Convert To
      </p>
      <div className="flex gap-1.5">
        {OPTIONS.map((opt) => {
          const isActive = targetType === opt.value
          const isDisabled = disabled || detectedType === opt.value

          return (
            <button
              key={opt.value}
              onClick={() => !isDisabled && onSelect(opt.value)}
              className="flex-1 text-[13px] font-medium transition-all"
              style={{
                height: 36,
                borderRadius: 10,
                border: isActive ? '1px solid #1A6EFF' : '1px solid #E5E5E3',
                background: isDisabled
                  ? '#F5F5F3'
                  : isActive
                  ? '#1A6EFF'
                  : '#F5F5F3',
                color: isDisabled
                  ? '#CCCCCC'
                  : isActive
                  ? 'white'
                  : '#6B6B6B',
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                transform: 'scale(1)',
                transition: 'transform 0.1s, background 0.15s, color 0.15s',
              }}
              onMouseDown={(e) => {
                if (!isDisabled) e.currentTarget.style.transform = 'scale(0.97)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              disabled={isDisabled}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
