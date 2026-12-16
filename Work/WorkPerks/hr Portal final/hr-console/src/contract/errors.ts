/**
 * One error shape.
 *
 * The two transports report failure differently and neither leaks past its adapter:
 *
 *   Express  HTTP status + {error: {code, message, details}}
 *   RPC      HTTP 200    + {ok: false, error: "<code>", ...details}
 *
 * PostgREST's own {code, message, details, hint} — a SQLSTATE or PGRST string — is a
 * TRANSPORT error and a separate branch. It never becomes a domain code.
 *
 * Read `code` from the body. HTTP status is a hint, never the source. The prototype's
 * status-to-code fallback is not ported: it mapped 409 to 'conflict' (not one of its own
 * codes, so it rendered the generic message), mapped 422 to validation_failed (swallowing
 * budget_exhausted and its shortfall details), and let 400 and 401 fall through to
 * 'internal' — so an expired session never routed to sign-in.
 */
import { ERROR_COPY, type ErrorCopy } from './generated/error-copy'

export type ErrorKind = 'error' | 'warn' | 'info'

export interface AppError {
  readonly code: string
  readonly message: string
  readonly details: Readonly<Record<string, unknown>>
  readonly retryable: boolean
  /** Copy tone, for the shared Error component. */
  readonly kind: ErrorKind
  readonly title: string
  /** Present only when the failure never reached the domain layer. */
  readonly transport?: TransportFault
}

export interface TransportFault {
  /** SQLSTATE, PGRST code, HTTP status, or 'network'. Diagnostic — never shown as copy. */
  readonly code: string
  readonly status: number | null
  readonly hint?: string
}

/** Codes that mean the session is gone. The router sends these to sign-in, keeping the draft. */
export const AUTH_CODES = new Set(['not_authenticated'])

/** Codes that mean the feature is not in this client's plan. Distinct from permission_denied. */
export const MODULE_CODES = new Set(['module_disabled'])

/**
 * Tone per code. The catalogue carries title, message and retryable but not tone, so this
 * is the prototype's ERRTEXT kind, kept verbatim where it had an opinion.
 */
const KIND: Readonly<Record<string, ErrorKind>> = {
  module_disabled: 'info',
  approval_required: 'info',
  stage_conflict: 'warn',
  slot_taken: 'warn',
  rate_limited: 'warn',
}

export class AppErrorException extends Error {
  constructor(readonly appError: AppError) {
    super(`${appError.code}: ${appError.message}`)
    this.name = 'AppErrorException'
  }
}

export function isAppError(e: unknown): e is AppErrorException {
  return e instanceof AppErrorException
}

/** Every detail key the catalogue declares for a code, so the UI knows what it may read. */
export function detailKeys(code: string): readonly string[] {
  return ERROR_COPY[code]?.detail_keys ?? []
}

export function copyFor(code: string): ErrorCopy | undefined {
  return ERROR_COPY[code]
}

/**
 * Build an AppError from a domain code. Copy comes from the generated catalogue; a message
 * the server sent overrides it, because the server may know more than the catalogue's
 * generic sentence.
 */
export function domainError(
  code: string,
  details: Record<string, unknown> = {},
  serverMessage?: string,
): AppError {
  const copy = ERROR_COPY[code]
  if (!copy) {
    // A code in neither the catalogue nor the prototype. Surfaced, never invented over.
    return {
      code,
      title: 'Something went wrong',
      message: serverMessage ?? `The server reported "${code}", which this app does not have copy for.`,
      details,
      retryable: false,
      kind: 'error',
    }
  }
  return {
    code,
    title: copy.title,
    message: serverMessage || copy.message,
    details,
    retryable: copy.retryable,
    kind: KIND[code] ?? 'error',
  }
}

/** A failure that never reached the domain layer: network, PostgREST, an HTML error page. */
export function transportError(fault: TransportFault, message?: string): AppError {
  const base = domainError('internal', {})
  return {
    ...base,
    message: message ?? base.message,
    retryable: fault.status === null || fault.status >= 500 || fault.code === 'network',
    transport: fault,
  }
}

export const throwApp = (e: AppError): never => {
  throw new AppErrorException(e)
}

/**
 * A route the app knows about that this transport cannot serve yet.
 *
 * `not_implemented` is CLIENT-ORIGIN — it is not in public.error_catalogue and no server
 * ever sends it. It is kept distinct from `not_found` (the server looked and there was
 * nothing there) and from `internal` (something broke), because a known gap is neither a
 * bug nor an absence of data, and reads to the user as "not built yet", not "went wrong".
 */
export const GAP_CODE = 'not_implemented'

export function gapError(method: string, why: string): AppError {
  return {
    code: GAP_CODE,
    title: 'Not built yet',
    message: why,
    details: { method },
    retryable: false,
    kind: 'info',
  }
}

export const isGap = (e: AppError): boolean => e.code === GAP_CODE
