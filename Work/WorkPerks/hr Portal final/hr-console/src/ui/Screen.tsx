/**
 * The three states, applied consistently.
 *
 * Every screen renders through `<Async>`, so loading, empty, error and "not built yet" look
 * the same everywhere and no screen invents its own variant.
 *
 * The gap state is deliberately not an error. A route the backend has not built is not a
 * failure the reader caused or can fix, so it reads as information, names what is missing,
 * and does not offer a Try again that cannot work.
 */
import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { isGap } from '@/contract/errors'
import { ErrorState, toAppError } from './ErrorState'

export function GapNotice({ error }: { error: unknown }) {
  const e = toAppError(error)
  return (
    <div className="blocked">
      <b>Not built yet.</b> {e.message}
    </div>
  )
}

export interface AsyncProps<T> {
  readonly query: UseQueryResult<T>
  /** Skeleton shaped like what is coming. Required — there is no default spinner. */
  readonly loading: ReactNode
  /** Shown when the query succeeds with nothing. */
  readonly empty?: ReactNode
  /** Decides whether a successful result counts as empty. */
  readonly isEmpty?: (data: T) => boolean
  readonly children: (data: T) => ReactNode
}

export function Async<T>({ query, loading, empty, isEmpty, children }: AsyncProps<T>) {
  if (query.isPending) return <>{loading}</>

  if (query.isError) {
    const e = toAppError(query.error)
    // A gap is a known absence, not a fault. Say so plainly and offer no retry.
    if (isGap(e)) return <GapNotice error={query.error} />
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  }

  const data = query.data as T
  const blank = isEmpty ? isEmpty(data) : Array.isArray(data) ? data.length === 0 : data == null
  if (blank && empty) return <>{empty}</>

  return <>{children(data)}</>
}
