import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect,
  useRef, useState, type ReactNode,
} from 'react'
import { ApiFailure } from '../mock/api'

/* ---------------------------------------------------------------------------
   Icon
   --------------------------------------------------------------------------- */

export function Icon({ name, size = 24, fill = false, className = '', style }: {
  name: string; size?: number; fill?: boolean; className?: string; style?: React.CSSProperties
}) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: size,
        width: size,
        height: size,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${size}`,
        ...style,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}

/* ---------------------------------------------------------------------------
   Layout primitives
   --------------------------------------------------------------------------- */

export function Card({ children, variant = 'outlined', className = '', style }: {
  children: ReactNode; variant?: 'outlined' | 'filled' | 'elevated'; className?: string; style?: React.CSSProperties
}) {
  return <div className={`card ${variant} ${className}`} style={style}>{children}</div>
}

export function CardHead({ title, subtitle, icon, action }: {
  title: string; subtitle?: string; icon?: string; action?: ReactNode
}) {
  return (
    <div className="card-head">
      {icon && (
        <div className="metric-icon" style={{ width: 36, height: 36 }}>
          <Icon name={icon} size={20} />
        </div>
      )}
      <div style={{ minWidth: 0 }}>
        <h3 className="t-title-m">{title}</h3>
        {subtitle && <p className="t-body-s dim" style={{ marginTop: 2 }}>{subtitle}</p>}
      </div>
      <div className="spacer" />
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions, endpoints }: {
  title: string; subtitle?: string; actions?: ReactNode; endpoints?: string[]
}) {
  return (
    <div style={{ padding: '16px 0 24px' }}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 className="t-headline-m">{title}</h1>
          {subtitle && <p className="t-body-m dim" style={{ marginTop: 6, maxWidth: '68ch' }}>{subtitle}</p>}
        </div>
        {actions && <div className="row" style={{ gap: 8 }}>{actions}</div>}
      </div>
      {endpoints && endpoints.length > 0 && (
        <div className="row wrap" style={{ gap: 6, marginTop: 14 }}>
          {endpoints.map((e) => (
            <span key={e} className={`endpoint${e.startsWith('!') ? ' missing' : ''}`}>
              {e.startsWith('!') ? e.slice(1) : e}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Metric tile
   --------------------------------------------------------------------------- */

export function Metric({ label, value, caption, icon, tone = 'primary', progress }: {
  label: string; value: ReactNode; caption?: string; icon?: string
  tone?: 'primary' | 'success' | 'warning' | 'error' | 'tertiary'
  progress?: { value: number; tone?: 'primary' | 'warning' | 'error' | 'success' }
}) {
  const bg: Record<string, string> = {
    primary: 'var(--md-sys-color-primary-container)',
    success: 'var(--wp-success-container)',
    warning: 'var(--wp-warning-container)',
    error: 'var(--md-sys-color-error-container)',
    tertiary: 'var(--md-sys-color-tertiary-container)',
  }
  const fg: Record<string, string> = {
    primary: 'var(--md-sys-color-on-primary-container)',
    success: 'var(--wp-on-success-container)',
    warning: 'var(--wp-on-warning-container)',
    error: 'var(--md-sys-color-on-error-container)',
    tertiary: 'var(--md-sys-color-on-tertiary-container)',
  }
  return (
    <Card>
      <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
        {icon && (
          <div className="metric-icon" style={{ background: bg[tone], color: fg[tone] }}>
            <Icon name={icon} size={22} />
          </div>
        )}
        <div className="metric" style={{ flex: 1, minWidth: 0 }}>
          <span className="t-label-l dim">{label}</span>
          <span className="value">{value}</span>
          {caption && <span className="caption">{caption}</span>}
        </div>
      </div>
      {progress && (
        <div className="bar" style={{ marginTop: 16 }}>
          <span
            className={progress.tone ?? 'primary'}
            style={{ width: `${Math.min(100, Math.max(0, progress.value))}%` }}
          />
        </div>
      )}
    </Card>
  )
}

/* ---------------------------------------------------------------------------
   Chips, bars, empty states
   --------------------------------------------------------------------------- */

export type ChipTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'tertiary'

export function StatusChip({ tone = 'neutral', children, dot = false }: {
  tone?: ChipTone; children: ReactNode; dot?: boolean
}) {
  return <span className={`chip ${tone}`}>{dot && <span className="dot" />}{children}</span>
}

export function Bar({ value, tone }: { value: number; tone?: 'primary' | 'warning' | 'error' | 'success' }) {
  return (
    <div className="bar">
      <span className={tone ?? 'primary'} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Empty({ icon, title, body, action }: {
  icon: string; title: string; body?: string; action?: ReactNode
}) {
  return (
    <div className="empty">
      <Icon name={icon} size={48} />
      <h3 className="t-title-m" style={{ color: 'var(--md-sys-color-on-surface)' }}>{title}</h3>
      {body && <p className="t-body-m" style={{ maxWidth: '46ch' }}>{body}</p>}
      {action}
    </div>
  )
}

/** Marks a surface the documented API cannot serve. Every instance is a real
    gap found while mapping the artifact against the API reference. */
export function GapBanner({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="gap-banner">
      <Icon name="construction" size={22} />
      <div>
        <p className="t-title-s" style={{ marginBottom: 4 }}>{title}</p>
        <div className="t-body-s">{children}</div>
      </div>
    </div>
  )
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="empty" style={{ padding: 48 }}>
      <md-circular-progress indeterminate style={{ '--md-circular-progress-size': '40px' } as React.CSSProperties} />
      <p className="t-body-m dim">{label}</p>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Data table
   --------------------------------------------------------------------------- */

export interface Column<T> {
  key: string
  header: string
  align?: 'left' | 'right'
  width?: number | string
  render: (row: T) => ReactNode
}

export function DataTable<T>({ columns, rows, rowKey, onRowClick, empty }: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  empty?: ReactNode
}) {
  if (!rows.length) {
    return <div className="table-wrap">{empty ?? <Empty icon="inbox" title="Nothing here yet" />}</div>
  }
  return (
    <div className="table-wrap">
      <table className="md">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.align === 'right' ? 'right' : ''} style={{ width: c.width }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className={onRowClick ? 'clickable' : ''}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((c) => (
                <td key={c.key} className={c.align === 'right' ? 'right' : ''}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Form controls

   @material/web fields are custom elements. React 19 sets `value` as a
   property, but change notifications arrive as native DOM events — so these
   wrappers bind with addEventListener rather than React's synthetic system.
   --------------------------------------------------------------------------- */

export function Field({
  label, value, onChange, type = 'text', supporting, error, disabled,
  prefix, suffix, required, style, placeholder, rows,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  supporting?: string
  error?: string
  disabled?: boolean
  prefix?: string
  suffix?: string
  required?: boolean
  style?: React.CSSProperties
  placeholder?: string
  rows?: number
}) {
  const ref = useRef<HTMLElement & { value: string }>(null)
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = () => cb.current(el.value)
    el.addEventListener('input', handler)
    return () => el.removeEventListener('input', handler)
  }, [])

  // Keep the element in sync when state changes from outside the field.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.value !== value) el.value = value
  }, [value])

  return (
    <md-outlined-text-field
      ref={ref as never}
      label={label}
      value={value}
      type={type}
      rows={rows}
      placeholder={placeholder}
      {...(rows ? { 'type': 'textarea' } : {})}
      {...(prefix ? { 'prefix-text': prefix } : {})}
      {...(suffix ? { 'suffix-text': suffix } : {})}
      {...(supporting && !error ? { 'supporting-text': supporting } : {})}
      {...(error ? { 'error': true, 'error-text': error } : {})}
      {...(disabled ? { disabled: true } : {})}
      {...(required ? { required: true } : {})}
      style={{ width: '100%', ...style }}
    />
  )
}

export function Select({ label, value, onChange, options, disabled, style, supporting }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string; disabled?: boolean }[]
  disabled?: boolean
  style?: React.CSSProperties
  supporting?: string
}) {
  const ref = useRef<HTMLElement & { value: string }>(null)
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = () => cb.current(el.value)
    el.addEventListener('change', handler)
    return () => el.removeEventListener('change', handler)
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.value !== value) el.value = value
  }, [value, options.length])

  return (
    <md-outlined-select
      ref={ref as never}
      label={label}
      value={value}
      {...(disabled ? { disabled: true } : {})}
      {...(supporting ? { 'supporting-text': supporting } : {})}
      style={{ width: '100%', ...style }}
    >
      {options.map((o) => (
        <md-select-option key={o.value} value={o.value} {...(o.disabled ? { disabled: true } : {})}>
          <div slot="headline">{o.label}</div>
        </md-select-option>
      ))}
    </md-outlined-select>
  )
}

export function Switch({ checked, onChange, disabled }: {
  checked: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  const ref = useRef<HTMLElement & { selected: boolean }>(null)
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = () => cb.current(el.selected)
    el.addEventListener('change', handler)
    return () => el.removeEventListener('change', handler)
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.selected !== checked) el.selected = checked
  }, [checked])

  return (
    <md-switch
      ref={ref as never}
      {...(checked ? { selected: true } : {})}
      {...(disabled ? { disabled: true } : {})}
    />
  )
}

export function Checkbox({ checked, onChange, disabled }: {
  checked: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  const ref = useRef<HTMLElement & { checked: boolean }>(null)
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = () => cb.current(el.checked)
    el.addEventListener('change', handler)
    return () => el.removeEventListener('change', handler)
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.checked !== checked) el.checked = checked
  }, [checked])

  return <md-checkbox ref={ref as never} {...(disabled ? { disabled: true } : {})} />
}

/* ---------------------------------------------------------------------------
   Dialog
   --------------------------------------------------------------------------- */

export function Dialog({ open, onClose, title, children, actions, width }: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  actions?: ReactNode
  width?: number
}) {
  const ref = useRef<HTMLElement & { open: boolean; show(): void; close(): void }>(null)
  const cb = useRef(onClose)
  cb.current = onClose

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = () => { if (!el.open) cb.current() }
    el.addEventListener('closed', handler)
    return () => el.removeEventListener('closed', handler)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.show()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <md-dialog ref={ref as never} style={{ width: width ? `${width}px` : undefined }}>
      <div slot="headline">{title}</div>
      <form slot="content" id="dialog-form" method="dialog" onSubmit={(e) => e.preventDefault()}>
        {children}
      </form>
      <div slot="actions">{actions}</div>
    </md-dialog>
  )
}

/* ---------------------------------------------------------------------------
   Snackbar — MD3 has no snackbar in @material/web yet, so this follows the
   spec's geometry (48dp min, 4dp corner, inverse-surface) by hand.
   --------------------------------------------------------------------------- */

interface Toast { id: number; message: string; tone: 'default' | 'error' }
const ToastCtx = createContext<(message: string, tone?: 'default' | 'error') => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastHost({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)

  const push = useCallback((message: string, tone: 'default' | 'error' = 'default') => {
    const id = ++seq.current
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4800)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div style={{
        position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', gap: 8, zIndex: 40, pointerEvents: 'none',
      }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            style={{
              minHeight: 48,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              borderRadius: 'var(--md-sys-shape-corner-extra-small)',
              background: t.tone === 'error'
                ? 'var(--md-sys-color-error-container)'
                : 'var(--md-sys-color-inverse-surface)',
              color: t.tone === 'error'
                ? 'var(--md-sys-color-on-error-container)'
                : 'var(--md-sys-color-inverse-on-surface)',
              font: 'var(--md-sys-typescale-body-medium)',
              boxShadow: 'var(--md-sys-elevation-3)',
              maxWidth: 'min(90vw, 560px)',
              animation: 'toast-in 250ms cubic-bezier(0.05,0.7,0.1,1)',
            }}
          >
            <Icon name={t.tone === 'error' ? 'error' : 'check_circle'} size={20} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes toast-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
    </ToastCtx.Provider>
  )
}

/* ---------------------------------------------------------------------------
   Async data hook — surfaces ApiFailure the way the spec models errors
   --------------------------------------------------------------------------- */

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiFailure | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError(null)
    Promise.resolve()
      .then(fn)
      .then((d) => { if (live) { setData(d); setLoading(false) } })
      .catch((e) => {
        if (!live) return
        setError(e instanceof ApiFailure ? e : new ApiFailure(500, { code: 'validation_failed', message: String(e) }))
        setLoading(false)
      })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  return { data, loading, error, reload: () => setNonce((n) => n + 1) }
}

/** module_disabled and permission_denied are different failures and the spec
    insists they are handled differently: hide the feature vs explain the gap. */
export function ApiErrorState({ error }: { error: ApiFailure }) {
  if (error.body.code === 'module_disabled') {
    return (
      <Empty
        icon="extension_off"
        title="Module not enabled"
        body="This client does not have the module. The feature is absent rather than disabled — server returns 403 module_disabled."
      />
    )
  }
  if (error.body.code === 'permission_denied') {
    return (
      <Empty
        icon="lock"
        title="You do not have access"
        body={error.body.message}
      />
    )
  }
  return <Empty icon="error" title={error.body.code} body={error.body.message} />
}
