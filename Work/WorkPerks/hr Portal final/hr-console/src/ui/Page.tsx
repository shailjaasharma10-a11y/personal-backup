/**
 * Shared page furniture. Every screen uses these rather than shaping its own.
 */
import type { ReactNode } from 'react'

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="spread" style={{ marginBottom: 24, alignItems: 'flex-start' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: '36px', fontWeight: 400, letterSpacing: '-0.3px' }}>{title}</h1>
        {sub && <div className="dim" style={{ marginTop: 6 }}>{sub}</div>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  )
}

export function Section({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ marginTop: 32 }}>
      <div className="spread" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18, lineHeight: '24px', fontWeight: 500 }}>{title}</h2>
        {note && <span className="dim" style={{ fontSize: 12.5 }}>{note}</span>}
      </div>
      {children}
    </section>
  )
}

export type PillTone = 'green' | 'red' | 'amber' | 'blue' | 'gray' | 'violet'

/**
 * Semantic colour carries information, never decoration. If the pill's colour is not saying
 * something the words do not, pass `gray`.
 */
export function Pill({ tone = 'gray', children }: { tone?: PillTone; children: ReactNode }) {
  const tones: Record<PillTone, { bg: string; fg: string }> = {
    green: { bg: 'var(--ok-container)', fg: 'var(--ok)' },
    red: { bg: 'var(--error-container)', fg: 'var(--error)' },
    amber: { bg: 'var(--warn-container)', fg: 'var(--warn)' },
    blue: { bg: 'var(--primary-container)', fg: 'var(--on-primary-container)' },
    violet: { bg: 'var(--tert-container)', fg: 'var(--tert)' },
    gray: { bg: 'var(--sc-high)', fg: 'var(--on-surface-var)' },
  }
  const t = tones[tone]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 23,
        padding: '0 9px',
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 500,
        background: t.bg,
        color: t.fg,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

/** A progress bar. `tone` only differs from neutral when the number itself is a warning. */
export function Meter({ value, tone = 'neutral', height = 8 }: { value: number; tone?: 'neutral' | 'warn' | 'bad'; height?: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  const fill = tone === 'bad' ? 'var(--error)' : tone === 'warn' ? 'var(--warn)' : 'var(--primary)'
  return (
    <div style={{ background: 'var(--sc-highest)', borderRadius: height, height, overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: fill }} />
    </div>
  )
}

export interface Column<T> {
  readonly key: string
  readonly header: string
  readonly width?: string
  /** Right-align and use tabular figures. Every column of numbers sets this. */
  readonly numeric?: boolean
  readonly render: (row: T) => ReactNode
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
}: {
  columns: readonly Column<T>[]
  rows: readonly T[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
}) {
  return (
    <div style={{ overflowX: 'auto', border: '1px solid var(--outline-var)', borderRadius: 12, background: 'var(--surface)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520 }}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className={c.numeric ? 'num' : undefined}
                style={{
                  width: c.width,
                  textAlign: c.numeric ? 'right' : 'left',
                  padding: '12px 16px',
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'var(--on-surface-var)',
                  borderBottom: '1px solid var(--outline-var)',
                  whiteSpace: 'nowrap',
                }}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={{ cursor: onRowClick ? 'pointer' : undefined }}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={c.numeric ? 'num' : undefined}
                  style={{
                    textAlign: c.numeric ? 'right' : 'left',
                    padding: '14px 16px',
                    borderBottom: '1px solid var(--outline-var)',
                  }}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A headline figure. Tone is set only when the number is itself the warning. */
export function Stat({ label, value, caption, tone }: { label: string; value: ReactNode; caption?: ReactNode; tone?: 'good' | 'bad' | 'warn' }) {
  const fg = tone === 'good' ? 'var(--ok)' : tone === 'bad' ? 'var(--error)' : tone === 'warn' ? 'var(--warn)' : 'var(--on-surface)'
  return (
    <div className="card">
      <div className="dim" style={{ fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase' }}>{label}</div>
      <div className="mono" style={{ fontSize: 30, lineHeight: '38px', marginTop: 8, color: fg }}>{value}</div>
      {caption && <div className="dim" style={{ fontSize: 12.5, marginTop: 4 }}>{caption}</div>}
    </div>
  )
}

/** Tabs. `value`/`onChange` live in the URL where a screen has deep links. */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--outline-var)', marginBottom: 20, overflowX: 'auto' }}>
      {tabs.map(([k, label]) => (
        <button
          key={k}
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          style={{
            border: 0,
            background: 'transparent',
            padding: '12px 16px',
            cursor: 'pointer',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            color: value === k ? 'var(--primary)' : 'var(--on-surface-var)',
            boxShadow: value === k ? 'inset 0 -3px 0 var(--primary)' : 'none',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
