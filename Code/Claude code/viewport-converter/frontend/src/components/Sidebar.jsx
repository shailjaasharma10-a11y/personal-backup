import React, { useRef } from 'react'
import { ArrowLeftRight, FileText, X, Monitor, Smartphone } from 'lucide-react'
import UploadZone from './UploadZone'
import FrameSlider from './FrameSlider'
import AnalysisBox from './AnalysisBox'

export default function Sidebar({
  imageFile,
  imagePreview,
  frameWidth,
  converting,
  analysis,
  designSpec,
  canConvert,
  onUpload,
  onClear,
  onFrameChange,
  onConvert,
  onDesignSpec,
}) {
  const specInputRef = useRef(null)

  const handleSpecFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onDesignSpec(ev.target.result)
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <aside
      style={{
        width: 260,
        minWidth: 260,
        background: 'white',
        borderRight: '1px solid #E5E5E3',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* App identity */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ArrowLeftRight size={20} color="#1A6EFF" />
            <span className="text-[15px] font-semibold" style={{ color: '#111' }}>ViewShift</span>
          </div>
          <p className="text-[12px] ml-7" style={{ color: '#6B6B6B' }}>Desktop → Mobile converter</p>
        </div>

        {/* Conversion direction badge */}
        <div
          className="flex items-center justify-center gap-2 py-2"
          style={{
            background: '#F8FAFF',
            border: '1px solid #DBEAFE',
            borderRadius: 10,
          }}
        >
          <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: '#16A34A' }}>
            <Monitor size={14} /> Desktop
          </span>
          <span style={{ color: '#AAAAAA', fontSize: 12 }}>→</span>
          <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: '#1A6EFF' }}>
            <Smartphone size={14} /> Mobile
          </span>
        </div>

        <div style={{ height: 1, background: '#E5E5E3' }} />

        {/* Upload */}
        <div>
          <UploadZone
            imageFile={imageFile}
            imagePreview={imagePreview}
            onUpload={onUpload}
            onClear={onClear}
          />
        </div>

        {/* Design spec upload */}
        <div>
          <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase mb-2">
            Design Spec <span style={{ color: '#CCCCCC', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
          </p>
          {designSpec ? (
            <div
              className="flex items-center justify-between px-3"
              style={{
                height: 36, borderRadius: 10, border: '1px solid #DBEAFE',
                background: '#F8FAFF',
              }}
            >
              <div className="flex items-center gap-2">
                <FileText size={13} color="#7C3AED" />
                <span className="text-[12px] font-medium" style={{ color: '#7C3AED' }}>Spec loaded</span>
                <span className="text-[11px]" style={{ color: '#AAAAAA' }}>
                  ({Math.round(designSpec.length / 1000)}k chars)
                </span>
              </div>
              <button onClick={() => onDesignSpec(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                <X size={13} color="#AAAAAA" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => specInputRef.current?.click()}
              className="w-full text-[12px]"
              style={{
                height: 36, borderRadius: 10, border: '1.5px dashed #CCCCCC',
                background: 'white', color: '#6B6B6B', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#7C3AED'
                e.currentTarget.style.color = '#7C3AED'
                e.currentTarget.style.background = '#FAF5FF'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#CCCCCC'
                e.currentTarget.style.color = '#6B6B6B'
                e.currentTarget.style.background = 'white'
              }}
            >
              <FileText size={13} />
              Upload design.md / .txt
            </button>
          )}
          <input
            ref={specInputRef}
            type="file"
            accept=".md,.txt,.markdown"
            className="hidden"
            onChange={handleSpecFile}
          />
          <p className="text-[10px] mt-1.5" style={{ color: '#AAAAAA' }}>
            Typography, spacing, tokens for precise mobile output.
          </p>
        </div>

        <div style={{ height: 1, background: '#E5E5E3' }} />

        {/* Frame slider */}
        <div>
          <FrameSlider
            frameWidth={frameWidth}
            onChange={onFrameChange}
            onQuickSet={onFrameChange}
            disabled={false}
          />
        </div>

        {/* Convert button */}
        <div>
          <button
            onClick={canConvert ? onConvert : undefined}
            disabled={!canConvert}
            className="w-full text-[14px] font-medium"
            style={{
              height: 44, borderRadius: 10,
              background: canConvert ? '#1A6EFF' : '#E5E5E3',
              color: canConvert ? 'white' : '#AAAAAA',
              border: 'none',
              cursor: canConvert ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => { if (canConvert) e.currentTarget.style.background = '#1557D4' }}
            onMouseLeave={(e) => { if (canConvert) e.currentTarget.style.background = '#1A6EFF' }}
            onMouseDown={(e) => { if (canConvert) e.currentTarget.style.transform = 'scale(0.98)' }}
            onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            {converting ? (<><Spinner />Converting…</>) : 'Convert to Mobile →'}
          </button>
        </div>

        {/* Analysis box */}
        {analysis && (
          <div>
            <AnalysisBox analysis={analysis} />
          </div>
        )}
      </div>
    </aside>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  )
}
