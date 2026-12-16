/**
 * Empty.
 *
 * An invitation to act: say what would appear here, and give the action that creates the
 * first one. Never a shrug — "No data" tells the reader nothing they did not already know.
 *
 * When the reader cannot create the first one (no permission, or it arrives from an HRMS
 * sync rather than from them), say who or what does instead. An empty state that offers a
 * button the reader may not press is worse than no button.
 */
import type { ReactNode } from 'react'

export interface EmptyProps {
  /** What is not here, as a sentence fragment: "No awards given this quarter". */
  readonly title: string
  /** What would appear here, and where it comes from. One or two sentences. */
  readonly children: ReactNode
  /** The action that creates the first one. Omit when the reader is not the one who can. */
  readonly action?: { readonly label: string; readonly onClick: () => void } | undefined
  /** A quieter second line: who does it instead, or what has to happen first. */
  readonly note?: ReactNode
}

export function Empty({ title, children, action, note }: EmptyProps) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{children}</p>
      {action && (
        <button type="button" className="btn" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {note && <div className="empty-note">{note}</div>}
    </div>
  )
}

/**
 * The empty state for a screen that is wired correctly but cannot return rows yet, because
 * auth.users is empty and current_employee_id() is null for every caller.
 *
 * This is deliberately not a fake-data shim. A screen that renders correctly and shows
 * nothing is honest; a screen faking data looks finished and isn't.
 */
export function BlockedOnAuth({ what }: { what: string }) {
  return (
    <div className="blocked">
      <b>{what} will be empty until sign-in works.</b> The database has no users yet, so it
      cannot tell who is asking, and it returns nothing to everybody rather than guessing.
      This screen is wired and will fill in on its own once that lands.
    </div>
  )
}
