/**
 * Draft preservation across an expired session.
 *
 * The prototype preserves what the user had typed and returns them to the record they were
 * on, not to Home. That behaviour is kept. The cookie makes it no harder: the draft is
 * client state, and the route is known, so both survive a round trip to sign-in.
 *
 * Held in sessionStorage, keyed by route, so it dies with the tab and never leaks between
 * users on a shared machine.
 */
const KEY = 'hr-console.draft'

export function saveDraft(route: string, values: Record<string, unknown>): void {
  try {
    const all = read()
    all[route] = values
    sessionStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* private window, or storage blocked. The draft is lost, which is the status quo. */
  }
}

export function takeDraft(route: string): Record<string, unknown> | null {
  try {
    const all = read()
    const v = all[route]
    if (!v) return null
    delete all[route]
    sessionStorage.setItem(KEY, JSON.stringify(all))
    return v
  } catch {
    return null
  }
}

function read(): Record<string, Record<string, unknown>> {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Record<string, Record<string, unknown>>) : {}
  } catch {
    return {}
  }
}
