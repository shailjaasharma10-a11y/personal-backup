import React, { useRef, useState } from 'react'
import { Upload, X } from 'lucide-react'

export default function UploadZone({ imageFile, imagePreview, onUpload, onClear }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) onUpload(file)
  }

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onUpload(file)
  }

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase">
        Input Screen
      </p>

      {/* Dropzone */}
      <div
        onClick={() => !imagePreview && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className="relative overflow-hidden cursor-pointer"
        style={{
          height: 160,
          borderRadius: 12,
          border: dragOver
            ? '1.5px dashed #1A6EFF'
            : imagePreview
            ? '1.5px solid #E5E5E3'
            : '1.5px dashed #CCCCCC',
          background: dragOver ? '#EFF4FF' : imagePreview ? '#F9F9F9' : 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'border-color 0.15s, background 0.15s',
        }}
      >
        {imagePreview ? (
          <>
            <img
              src={imagePreview}
              alt="Uploaded screenshot"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <button
              onClick={(e) => { e.stopPropagation(); onClear() }}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid #E5E5E3' }}
            >
              <X size={11} color="#111" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 select-none">
            <Upload size={20} color="#AAAAAA" />
            <span className="text-[12px]" style={{ color: '#6B6B6B' }}>
              {dragOver ? 'Release to upload' : 'Drop desktop screenshot'}
            </span>
            <span className="text-[11px]" style={{ color: '#AAAAAA' }}>
              or click to browse
            </span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  )
}
