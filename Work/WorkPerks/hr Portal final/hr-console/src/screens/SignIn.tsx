/**
 * Sign in — email + OTP, cookie session.
 *
 * The backend uses an HttpOnly SameSite=Lax cookie and requires credentials: 'include'.
 * The prototype's Bearer token, password screen and SSO screen have no backend behind them
 * and are cut. This screen is the whole of authentication.
 *
 * What happens to a draft: the router hands us `from`, the route the session expired on,
 * and whatever the user had typed is held in sessionStorage under that route. Signing back
 * in returns them to the record they were on, not to Home.
 *
 * One limit worth stating: an HttpOnly cookie is unreadable to JavaScript, so the app
 * cannot tell "expired" from "never signed in" before its first failing call. The 401 is
 * the signal, which is why the redirect happens on the failed request rather than ahead of it.
 */
import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { useClient } from '@/app/ClientProvider'
import { ErrorState } from '@/ui/ErrorState'
import { PageHead } from '@/ui/Page'

export function SignIn() {
  const client = useClient()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)

  const request = useMutation({
    mutationFn: () => client.requestOtp(email),
    onSuccess: () => setSent(true),
  })

  const verify = useMutation({
    mutationFn: () => client.verifyOtp(email, code),
    // The cookie arrived on the response. Nothing is stored here.
    onSuccess: () => navigate(from, { replace: true }),
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (sent) verify.mutate()
    else request.mutate()
  }

  return (
    <div style={{ maxWidth: 400, margin: '10vh auto', padding: '0 24px' }}>
      <PageHead title="Sign in" sub="We send a code to your work email. No password to remember." />

      <form onSubmit={submit}>
        <label className="f">
          <span className="lb">Work email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={sent}
          />
        </label>

        {sent && (
          <label className="f">
            <span className="lb">The code we sent you</span>
            <span className="hp">Six digits. It expires in ten minutes.</span>
            <input
              className="mono"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
            />
          </label>
        )}

        {(request.isError || verify.isError) && (
          <div style={{ marginBottom: 16 }}>
            <ErrorState error={request.error ?? verify.error} />
          </div>
        )}

        <button type="submit" className="btn" disabled={request.isPending || verify.isPending}>
          {request.isPending || verify.isPending ? 'Working…' : sent ? 'Sign in' : 'Send me a code'}
        </button>

        {sent && (
          <button
            type="button"
            className="btn gh"
            style={{ marginTop: 12, display: 'block' }}
            onClick={() => {
              setSent(false)
              setCode('')
            }}
          >
            Use a different email
          </button>
        )}
      </form>
    </div>
  )
}
