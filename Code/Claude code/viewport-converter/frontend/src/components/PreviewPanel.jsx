import React, { useState } from 'react'
import { Upload, Sparkles } from 'lucide-react'

const TYPE_META = {
  mweb: { emoji: '📱', label: 'Mobile', px: '375px', bg: '#EFF4FF', color: '#1A6EFF' },
  tablet: { emoji: '⬜', label: 'Tablet', px: '768px', bg: '#FFF7ED', color: '#D97706' },
  dweb: { emoji: '🖥', label: 'Desktop', px: '1280px', bg: '#F0FDF4', color: '#16A34A' },
}

function Pill({ bg, color, children }) {
  return (
    <span
      className="text-[11px] font-medium"
      style={{
        background: bg,
        color,
        borderRadius: 999,
        padding: '2px 8px',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

function SkeletonLoader() {
  return (
    <div className="p-4 space-y-3">
      {[100, 80, 90, 60, 75, 85, 50].map((w, i) => (
        <div
          key={i}
          className="skeleton"
          style={{ height: i === 0 ? 32 : 16, width: `${w}%` }}
        />
      ))}
      <div className="grid grid-cols-2 gap-3 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" style={{ height: 80 }} />
        ))}
      </div>
    </div>
  )
}

export default function PreviewPanel({
  type,
  viewType,
  frameWidth,
  imagePreview,
  outputHtml,
  loading,
  error,
}) {
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const isInput = type === 'input'
  const meta = viewType ? TYPE_META[viewType] : null

  return (
    <div
      className="panel-card flex flex-col"
      style={{
        background: 'white',
        border: '1px solid #E5E5E3',
        borderRadius: 16,
        overflow: 'hidden',
        minWidth: 0,
        flex: 1,
      }}
    >
      {/* Panel header */}
      <div
        className="flex items-center justify-between px-4 shrink-0"
        style={{
          height: 40,
          borderBottom: '1px solid #E5E5E3',
        }}
      >
        <span className="text-[12px] font-medium" style={{ color: '#111' }}>
          {isInput ? 'Input' : 'AI Output'}
        </span>
        <div className="flex items-center gap-1.5">
          {meta && isInput && (
            <Pill bg={meta.bg} color={meta.color}>
              {meta.emoji} {meta.label} · {meta.px}
            </Pill>
          )}
          {meta && !isInput && (
            <>
              <Pill bg={meta.bg} color={meta.color}>
                {meta.emoji} {meta.label} · {frameWidth}px
              </Pill>
              <Pill bg="#F3E8FF" color="#7C3AED">
                ⚡ AI
              </Pill>
            </>
          )}
        </div>
      </div>

      {/* Panel body */}
      <div
        className="flex-1 overflow-auto flex items-start justify-center"
        style={{ background: '#F9F9F9', minHeight: 0 }}
      >
        {isInput ? (
          imagePreview ? (
            <img
              src={imagePreview}
              alt="Uploaded"
              style={{
                width: '100%',
                maxHeight: 560,
                objectFit: 'contain',
                display: 'block',
                background: 'white',
              }}
            />
          ) : (
            <EmptyState icon={<Upload size={28} color="#AAAAAA" />} text="Upload a screenshot to begin" />
          )
        ) : error ? (
          <div className="flex items-center justify-center w-full h-full p-6">
            <span
              className="text-[13px] font-medium px-4 py-2"
              style={{
                background: '#FFF0F0',
                color: '#FF4444',
                border: '1px solid #FFCCCC',
                borderRadius: 999,
              }}
            >
              {error}
            </span>
          </div>
        ) : loading ? (
          <div className="w-full" style={{ height: 560 }}>
            <SkeletonLoader />
          </div>
        ) : outputHtml ? (
          <div
            className="overflow-auto"
            style={{ width: '100%', height: 560, display: 'flex', justifyContent: 'center' }}
          >
            <iframe
              key={outputHtml}
              srcDoc={outputHtml}
              style={{
                width: frameWidth,
                height: 560,
                border: 'none',
                flexShrink: 0,
                opacity: iframeLoaded ? 1 : 0,
                transition: 'opacity 0.3s ease',
                background: 'white',
              }}
              onLoad={() => setIframeLoaded(true)}
              title="AI Output"
              sandbox="allow-scripts"
            />
          </div>
        ) : (
          <EmptyState
            icon={<Sparkles size={28} color="#AAAAAA" />}
            text="Converted layout appears here"
          />
        )}
      </div>
    </div>
  )
}

function EmptyState({ icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 w-full" style={{ height: 560 }}>
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 16,
          border: '1.5px dashed #CCCCCC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'white',
        }}
      >
        {icon}
      </div>
      <span className="text-[13px]" style={{ color: '#AAAAAA' }}>
        {text}
      </span>
    </div>
  )
}
