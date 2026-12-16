/**
 * Loading.
 *
 * Skeletons shaped like the final layout, so nothing jumps when data lands. No full-page
 * spinners — a spinner tells you to wait; a skeleton tells you what is coming.
 *
 * A screen picks the shape that matches what it is about to render. If none fits, add a
 * shape here rather than a one-off in the screen.
 */
import type { CSSProperties } from 'react'

const hidden = { 'aria-hidden': true } as const

/** Wraps any skeleton so a screen reader is told the region is busy rather than empty. */
export function LoadingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span style={srOnly}>{label}</span>
      {children}
    </div>
  )
}

const srOnly: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
}

export function SkeletonLine({ width = '100%', height = 14 }: { width?: string | number; height?: number }) {
  return <div className="sk sk-line" style={{ width, height }} {...hidden} />
}

/** A form: label + field, repeated. Matches the give screen's left column. */
export function SkeletonForm({ fields = 3 }: { fields?: number }) {
  return (
    <LoadingRegion label="Loading the form">
      {Array.from({ length: fields }, (_, i) => (
        <div className="f" key={i}>
          <div className="sk" style={{ height: 14, width: 120, marginBottom: 8 }} {...hidden} />
          <div className="sk" style={{ height: 44, borderRadius: 8 }} {...hidden} />
        </div>
      ))}
      <div className="sk" style={{ height: 40, width: 160, borderRadius: 20 }} {...hidden} />
    </LoadingRegion>
  )
}

/** A summary card: a heading and rows of label/figure pairs. */
export function SkeletonCard({ rows = 4, title = true }: { rows?: number; title?: boolean }) {
  return (
    <LoadingRegion label="Loading">
      <div className="card">
        {title && <div className="sk sk-title" {...hidden} />}
        {Array.from({ length: rows }, (_, i) => (
          <div className="spread" style={{ padding: '8px 0' }} key={i}>
            <div className="sk" style={{ height: 14, width: 88 }} {...hidden} />
            <div className="sk sk-figure" {...hidden} />
          </div>
        ))}
      </div>
    </LoadingRegion>
  )
}

/**
 * A table. `columns` should be the real column widths so the header does not shift when
 * rows arrive — the figure column stays right-aligned and the same width throughout.
 */
export function SkeletonTable({
  rows = 6,
  columns = ['52%', '24%', '24%'],
}: {
  rows?: number
  columns?: readonly string[]
}) {
  return (
    <LoadingRegion label="Loading the list">
      <table className="sk-table">
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r}>
              {columns.map((w, c) => (
                <td key={c} style={{ width: w }}>
                  <div
                    className="sk"
                    style={{ height: 14, width: c === 0 ? '70%' : '48%', marginLeft: c === 0 ? 0 : 'auto' }}
                    {...hidden}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </LoadingRegion>
  )
}

/** A row of headline figures. */
export function SkeletonMetrics({ count = 3 }: { count?: number }) {
  return (
    <LoadingRegion label="Loading figures">
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))`, gap: 16 }}>
        {Array.from({ length: count }, (_, i) => (
          <div className="card" key={i}>
            <div className="sk" style={{ height: 11, width: 72, marginBottom: 12 }} {...hidden} />
            <div className="sk sk-figure" {...hidden} />
          </div>
        ))}
      </div>
    </LoadingRegion>
  )
}
