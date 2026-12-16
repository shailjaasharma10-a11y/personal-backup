import React, { useState } from 'react'
import { Eye, EyeOff, KeyRound, CheckCircle } from 'lucide-react'

export default function ApiKeyInput({ apiKey, onChange }) {
  const [visible, setVisible] = useState(false)
  const [focused, setFocused] = useState(false)

  const isSet = apiKey && apiKey.startsWith('sk-')

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-semibold tracking-widest text-[#AAAAAA] uppercase">
        Anthropic API Key
      </p>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          border: focused
            ? '1px solid #1A6EFF'
            : isSet
            ? '1px solid #16A34A'
            : '1px solid #E5E5E3',
          borderRadius: 10,
          background: 'white',
          overflow: 'hidden',
          transition: 'border-color 0.15s',
        }}
      >
        <span style={{ padding: '0 8px', display: 'flex', alignItems: 'center' }}>
          {isSet
            ? <CheckCircle size={13} color="#16A34A" />
            : <KeyRound size={13} color="#AAAAAA" />}
        </span>
        <input
          type={visible ? 'text' : 'password'}
          value={apiKey}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="sk-ant-api03-..."
          style={{
            flex: 1,
            height: 34,
            border: 'none',
            outline: 'none',
            fontSize: 12,
            color: '#111',
            background: 'transparent',
            fontFamily: isSet && !visible ? 'monospace' : 'inherit',
          }}
        />
        <button
          onClick={() => setVisible((v) => !v)}
          style={{
            padding: '0 8px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
          }}
          tabIndex={-1}
        >
          {visible
            ? <EyeOff size={13} color="#AAAAAA" />
            : <Eye size={13} color="#AAAAAA" />}
        </button>
      </div>
      <p className="text-[10px]" style={{ color: '#AAAAAA' }}>
        Saved locally in your browser.{' '}
        <a
          href="https://console.anthropic.com/settings/keys"
          target="_blank"
          rel="noreferrer"
          style={{ color: '#1A6EFF', textDecoration: 'none' }}
        >
          Get a key →
        </a>
      </p>
    </div>
  )
}
