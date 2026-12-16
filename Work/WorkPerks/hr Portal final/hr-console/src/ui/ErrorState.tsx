/**
 * Error.
 *
 * What went wrong and what to do next, in the interface's voice. Errors do not apologise
 * and are never vague.
 *
 * Copy comes from the generated catalogue (public.error_catalogue, 25 codes) with the
 * prototype's ERRTEXT filling the two gaps. This component never writes copy of its own —
 * it renders the copy the code carries, plus whatever detail keys the catalogue declares.
 *
 * Detail rendering is the prototype's, kept: a shortfall reads "Short by ₹1,300 — ₹1,200
 * left, ₹2,500 needed", which is more use than either figure alone.
 */
import type { ReactNode } from 'react'
import { type AppError, isAppError } from '@/contract/errors'
import { formatMoney, moneyFromRupees } from '@/contract/money'

export interface ErrorStateProps {
  readonly error: unknown
  /** Offered when the error is retryable. */
  readonly onRetry?: (() => void) | undefined
  /** An escape hatch the screen can offer — "Send a thank-you instead", say. */
  readonly children?: ReactNode
}

/** Anything thrown anywhere becomes one shape before it reaches a component. */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error.appError
  return {
    code: 'internal',
    title: 'Something went wrong',
    message: 'Nothing was saved. Try again, and if it keeps happening tell us what you were doing.',
    details: {},
    retryable: true,
    kind: 'error',
  }
}

const rupees = (v: unknown): string => formatMoney(moneyFromRupees(v as number | null))

/**
 * The detail line, built from the keys the catalogue declares for this code. Only keys the
 * catalogue names are read — an unexpected key is ignored rather than printed raw.
 */
function Details({ error }: { error: AppError }) {
  const d = error.details
  const out: ReactNode[] = []

  // budget_exhausted {budget_id, remaining, required, awards_remaining}
  // insufficient_balance {required, available, shortfall, pocket}
  if (d.required != null && (d.remaining != null || d.available != null)) {
    const have = d.remaining ?? d.available
    const short = d.shortfall ?? (Number(d.required) - Number(have))
    out.push(
      <div className="detail" key="short">
        <b>Short by {rupees(short)}</b> — {rupees(have)} left, {rupees(d.required)} needed.
      </div>,
    )
  }
  if (d.awards_remaining != null && d.required == null) {
    out.push(
      <div className="detail" key="awards">
        <b className="tnum">{String(d.awards_remaining)}</b> awards left in this budget.
      </div>,
    )
  }
  // department_not_empty {employee_count, child_count}
  if (d.employee_count != null || d.child_count != null) {
    const people = Number(d.employee_count ?? 0)
    const teams = Number(d.child_count ?? 0)
    const parts = [
      people ? `${people} ${people === 1 ? 'person is' : 'people are'} still in it` : null,
      teams ? `${teams} ${teams === 1 ? 'team sits' : 'teams sit'} under it` : null,
    ].filter(Boolean)
    out.push(
      <div className="detail" key="dept">
        {parts.join(' and ')}. Move them somewhere else first.
      </div>,
    )
  }
  // compliance_open {issues[]}
  if (Array.isArray(d.issues) && d.issues.length) {
    out.push(
      <ul className="detail" key="issues" style={{ margin: '8px 0 0', paddingLeft: 20 }}>
        {(d.issues as unknown[]).map((i, n) => (
          <li key={n}>{typeof i === 'string' ? i : ((i as { message?: string })?.message ?? JSON.stringify(i))}</li>
        ))}
      </ul>,
    )
  }
  // validation_failed {fields, missing}
  if (Array.isArray(d.missing) && d.missing.length) {
    out.push(
      <div className="detail" key="missing">
        Still needed: {(d.missing as string[]).join(', ')}.
      </div>,
    )
  }
  // rate_limited {retry_after}
  if (d.retry_after != null) {
    out.push(
      <div className="detail" key="retry">
        Try again in about <span className="tnum">{String(d.retry_after)}</span> seconds.
      </div>,
    )
  }
  // stage_conflict {current_stage, submitted_at}
  if (d.current_stage != null) {
    out.push(
      <div className="detail" key="stage">
        It is now <b>{String(d.current_stage)}</b>.
      </div>,
    )
  }
  // module_disabled {module}
  if (d.module != null) {
    out.push(
      <div className="detail" key="module">
        <b>{String(d.module)}</b> is not switched on for your company.
      </div>,
    )
  }
  // permission_denied {permission}
  if (d.permission != null) {
    out.push(
      <div className="detail" key="perm">
        Ask an HR owner for <span className="ref">{String(d.permission)}</span>.
      </div>,
    )
  }
  // expired {end_date}
  if (d.end_date != null) {
    out.push(
      <div className="detail" key="expired">
        It ended on {String(d.end_date)}.
      </div>,
    )
  }
  // internal {ref}
  if (d.ref != null) {
    out.push(
      <div className="detail" key="ref">
        If you report this, mention <span className="ref">{String(d.ref)}</span>.
      </div>,
    )
  }
  return <>{out}</>
}

export function ErrorState({ error, onRetry, children }: ErrorStateProps) {
  const e = toAppError(error)
  const cls = { error: 'm-bad', warn: 'm-warn', info: 'm-info' }[e.kind]

  return (
    <div className={`msg ${cls}`} role="alert">
      <span className="ic" aria-hidden="true">
        !
      </span>
      <div style={{ minWidth: 0 }}>
        <div className="t">{e.title}</div>
        <div className="s">{e.message}</div>
        <Details error={e} />
        {(onRetry || children) && (
          <div className="actions">
            {e.retryable && onRetry && (
              <button type="button" className="btn ter" onClick={onRetry}>
                Try again
              </button>
            )}
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
