/**
 * Sends an expired session to sign-in, remembering where it happened.
 *
 * The redirect fires on `not_authenticated` from the body — not on an HTTP status. An
 * HttpOnly cookie cannot be inspected from JavaScript, so the first failing call is the
 * only signal available, and `from` carries the route so sign-in returns the user to the
 * record they were on rather than to Home.
 */
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AUTH_CODES } from '@/contract/errors'
import { useSession } from './ClientProvider'
import { toAppError } from '@/ui/ErrorState'

export function RequireSession({ children }: { children: ReactNode }) {
  const session = useSession()
  const location = useLocation()

  if (session.isError && AUTH_CODES.has(toAppError(session.error).code)) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />
  }

  return <>{children}</>
}
