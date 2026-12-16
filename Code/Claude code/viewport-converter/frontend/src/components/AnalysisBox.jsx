import React from 'react'

function parseBullets(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('•'))
    .map((line) => line.replace(/^•\s*/, '').trim())
}

export default function AnalysisBox({ analysis }) {
  if (!analysis) return null

  const bullets = parseBullets(analysis)

  return (
    <div
      className="slide-up space-y-2"
    >
      <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase">
        Layout Decisions
      </p>
      <div
        style={{
          background: '#F8FAFF',
          border: '1px solid #DBEAFE',
          borderRadius: 10,
          padding: 12,
        }}
      >
        <ul className="space-y-2.5">
          {bullets.map((bullet, i) => (
            <li key={i} className="flex items-start gap-2">
              <span
                className="shrink-0 mt-[5px]"
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: '#1A6EFF',
                  display: 'inline-block',
                }}
              />
              <span className="text-[12px] leading-relaxed" style={{ color: '#111111' }}>
                {bullet}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
