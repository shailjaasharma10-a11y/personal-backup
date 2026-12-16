/**
 * Sign-off requests, delegation and admin.
 *
 * The prototype keeps all of this in the browser: raising a request, approving it, refusing
 * it, withdrawing it, handing sign-off to a colleague and ending that handover. None of it
 * has a backend, and none of it is faked here.
 *
 * The routes it needs are named in REPORT.md §4, items 5–15. Until they exist this screen
 * says what it would do rather than pretending to do it — a screen that looks finished and
 * writes nowhere is worse than one that admits the gap.
 */
import { PageHead, Section } from '@/ui/Page'

const NEEDED: readonly { what: string; route: string }[] = [
  { what: 'Raise a request', route: 'POST /api/hr-requests' },
  { what: 'Approve one', route: 'POST /api/hr-requests/:id/approve' },
  { what: 'Refuse one, with a reason', route: 'POST /api/hr-requests/:id/reject' },
  { what: 'Withdraw your own', route: 'DELETE /api/hr-requests/:id' },
  { what: 'The queue, and its badge count', route: 'GET /api/hr-requests/inbox' },
  { what: 'Hand sign-off to a colleague', route: 'POST /api/approvals/delegations' },
  { what: 'End a handover', route: 'DELETE /api/approvals/delegations/:id' },
  { what: 'Give someone access to the console', route: 'POST /api/access/invites' },
]

export function Requests() {
  return (
    <>
      <PageHead title="Sign-off requests" sub="Changes that need an owner's signature before they take effect" />

      <div className="blocked">
        <b>Not built yet.</b> There is no backend for this. The prototype does all of it in
        the browser, so a request raised there disappears when the page reloads and nobody
        else ever sees it. Rather than repeat that, this screen stays empty until the routes
        below exist.
      </div>

      <Section title="What it needs" note="specified, not built">
        <div style={{ border: '1px solid var(--outline-var)', borderRadius: 12, background: 'var(--surface)', overflow: 'hidden' }}>
          {NEEDED.map((n) => (
            <div key={n.route} className="spread" style={{ padding: '14px 16px', borderBottom: '1px solid var(--outline-var)', alignItems: 'center', gap: 16 }}>
              <span>{n.what}</span>
              <span className="mono dim" style={{ fontSize: 12, textAlign: 'right' }}>{n.route}</span>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
