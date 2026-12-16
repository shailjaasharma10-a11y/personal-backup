/**
 * Shared fetch plumbing for both adapters.
 *
 * `credentials: 'include'` on every request — the backend uses an HttpOnly SameSite=Lax
 * cookie session. No Bearer token is sent. The prototype's Authorization header is gone
 * along with its password and SSO screens.
 */
import { AppErrorException, domainError, transportError } from '@/contract/errors'

export interface HttpResult<T> {
  readonly status: number
  readonly headers: Headers
  readonly body: T
}

export interface HttpRequest {
  readonly method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  readonly path: string
  readonly body?: unknown
  readonly idempotencyKey?: string
  readonly headers?: Record<string, string>
  readonly signal?: AbortSignal
}

export async function httpJson<T>(baseUrl: string, req: HttpRequest): Promise<HttpResult<T>> {
  const headers: Record<string, string> = { Accept: 'application/json', ...req.headers }
  let payload: BodyInit | undefined

  if (req.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(req.body)
  }
  // Every money-moving POST carries one. Replay is detected from the response header.
  if (req.idempotencyKey) headers['Idempotency-Key'] = req.idempotencyKey

  let res: Response
  try {
    res = await fetch(`${baseUrl}${req.path}`, {
      method: req.method,
      headers,
      body: payload,
      credentials: 'include',
      signal: req.signal,
    })
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err
    throw new AppErrorException(
      transportError(
        { code: 'network', status: null },
        'We could not reach the server. Check your connection and try again.',
      ),
    )
  }

  if (res.status === 204) {
    return { status: res.status, headers: res.headers, body: undefined as T }
  }

  const text = await res.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      // An HTML error page or a proxy response. Transport, not domain.
      throw new AppErrorException(
        transportError({ code: 'non_json', status: res.status }, 'The server sent something we could not read.'),
      )
    }
  }

  return { status: res.status, headers: res.headers, body: body as T }
}

/** `Idempotency-Replayed: true` means this is the original result, not a second grant. */
export function wasReplayed(headers: Headers): boolean {
  const v = headers.get('Idempotency-Replayed')
  return v === 'true' || v === '1'
}

export const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'string' ? Number(v) : (v as number)
  return Number.isFinite(n) ? n : null
}

export const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null)

export const bool = (v: unknown, fallback = false): boolean => (typeof v === 'boolean' ? v : fallback)

/** A code we could not classify. Never guessed at from a status. */
export function unknownDomainError(raw: unknown, status: number): never {
  throw new AppErrorException(
    domainError('internal', { raw, status }, 'The server reported a failure we do not recognise.'),
  )
}
