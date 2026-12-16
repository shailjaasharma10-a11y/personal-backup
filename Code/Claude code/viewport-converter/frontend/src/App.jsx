import React, { useState, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import PreviewPanel from './components/PreviewPanel'

export default function App() {
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [frameWidth, setFrameWidth] = useState(375)
  const [converting, setConverting] = useState(false)
  const [outputHtml, setOutputHtml] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [convertError, setConvertError] = useState(null)
  const [designSpec, setDesignSpec] = useState(null)

  const handleUpload = useCallback((file) => {
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setOutputHtml(null)
    setAnalysis(null)
    setConvertError(null)
  }, [])

  const handleClear = useCallback(() => {
    setImageFile(null)
    setImagePreview(null)
    setOutputHtml(null)
    setAnalysis(null)
    setConvertError(null)
  }, [])

  const handleFrameChange = useCallback((width) => {
    setFrameWidth(width)
  }, [])

  const handleDesignSpec = useCallback((text) => {
    setDesignSpec(text)
  }, [])

  const runConvert = async () => {
    if (!imageFile) return
    setConverting(true)
    setOutputHtml(null)
    setAnalysis(null)
    setConvertError(null)

    try {
      const form = new FormData()
      form.append('file', imageFile)
      form.append('detected_type', 'dweb')
      form.append('target_type', 'mweb')
      form.append('target_width', frameWidth)
      if (designSpec) form.append('design_spec', designSpec)
      const res = await fetch('/api/convert', { method: 'POST', body: form })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || 'Conversion failed')
      }
      const data = await res.json()
      setOutputHtml(data.html)
      setAnalysis(data.analysis)
    } catch (err) {
      setConvertError(err.message || 'Conversion failed. Please try again.')
    } finally {
      setConverting(false)
    }
  }

  const handleConvert = useCallback(() => {
    runConvert()
  }, [imageFile, frameWidth, designSpec])

  const canConvert = !!imageFile && !converting

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        imageFile={imageFile}
        imagePreview={imagePreview}
        frameWidth={frameWidth}
        converting={converting}
        analysis={analysis}
        designSpec={designSpec}
        canConvert={canConvert}
        onUpload={handleUpload}
        onClear={handleClear}
        onFrameChange={handleFrameChange}
        onConvert={handleConvert}
        onDesignSpec={handleDesignSpec}
      />

      {/* Main area */}
      <div className="flex flex-col flex-1 overflow-hidden dot-grid">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-5 shrink-0"
          style={{ height: 52, background: 'white', borderBottom: '1px solid #E5E5E3' }}
        >
          <div className="flex items-center gap-2 text-[13px]" style={{ color: '#6B6B6B' }}>
            {imageFile ? (
              <>
                <span
                  className="font-medium"
                  style={{ background: '#F0FDF4', color: '#16A34A', borderRadius: 999, padding: '2px 8px', fontSize: 12 }}
                >
                  🖥 Desktop
                </span>
                <span style={{ color: '#AAAAAA' }}>→</span>
                <span
                  className="font-medium"
                  style={{ background: '#EFF4FF', color: '#1A6EFF', borderRadius: 999, padding: '2px 8px', fontSize: 12 }}
                >
                  📱 Mobile
                </span>
                {designSpec && (
                  <span
                    className="font-medium"
                    style={{ background: '#F3E8FF', color: '#7C3AED', borderRadius: 999, padding: '2px 8px', fontSize: 11 }}
                  >
                    ✦ Design spec active
                  </span>
                )}
              </>
            ) : (
              <span style={{ color: '#AAAAAA' }}>Upload a desktop screenshot to get started</span>
            )}
          </div>
          {imageFile && (
            <span className="text-[12px]" style={{ color: '#6B6B6B' }}>
              Mobile preview at{' '}
              <span className="font-medium" style={{ color: '#1A6EFF' }}>{frameWidth}px</span>
            </span>
          )}
        </div>

        {/* Preview zone */}
        <div className="flex-1 overflow-auto p-6">
          <div className="flex gap-5 h-full" style={{ minHeight: 0 }}>
            <PreviewPanel
              type="input"
              viewType="dweb"
              frameWidth={frameWidth}
              imagePreview={imagePreview}
              outputHtml={null}
              loading={false}
              error={null}
            />
            <PreviewPanel
              type="output"
              viewType="mweb"
              frameWidth={frameWidth}
              imagePreview={null}
              outputHtml={outputHtml}
              loading={converting}
              error={convertError}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
