/**
 * Cursor pagination, as a shared concern.
 *
 * Every list is `?limit=&cursor=`, default 50, max 200, returning `next_cursor` and
 * `has_more`. Offsets are explicitly unsupported — they drift when rows are inserted
 * mid-scroll, which for an employee list syncing from an HRMS is not hypothetical.
 *
 * No screen builds a query string by hand.
 */
export const PAGE_DEFAULT = 50
export const PAGE_MAX = 200

export interface PageRequest {
  readonly limit?: number
  readonly cursor?: string | null
}

export interface Page<T> {
  readonly items: readonly T[]
  readonly nextCursor: string | null
  readonly hasMore: boolean
}

export function emptyPage<T>(): Page<T> {
  return { items: [], nextCursor: null, hasMore: false }
}

export function clampLimit(limit: number | undefined): number {
  if (limit === undefined) return PAGE_DEFAULT
  return Math.max(1, Math.min(PAGE_MAX, Math.trunc(limit)))
}

/** Query params for a cursor page, merged with a screen's own filters. */
export function pageParams(page: PageRequest = {}, filters: Record<string, unknown> = {}): URLSearchParams {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(filters)) {
    if (v === null || v === undefined || v === '') continue
    p.set(k, String(v))
  }
  p.set('limit', String(clampLimit(page.limit)))
  if (page.cursor) p.set('cursor', page.cursor)
  return p
}

/** Normalise whatever a transport returned into a Page. */
export function toPage<T>(items: readonly T[], nextCursor: unknown, hasMore: unknown): Page<T> {
  const cursor = typeof nextCursor === 'string' && nextCursor !== '' ? nextCursor : null
  return {
    items,
    nextCursor: cursor,
    hasMore: typeof hasMore === 'boolean' ? hasMore : cursor !== null,
  }
}

/** Flatten TanStack Query's infinite pages for rendering. */
export function flattenPages<T>(pages: readonly Page<T>[] | undefined): readonly T[] {
  if (!pages) return []
  return pages.flatMap((p) => p.items)
}
