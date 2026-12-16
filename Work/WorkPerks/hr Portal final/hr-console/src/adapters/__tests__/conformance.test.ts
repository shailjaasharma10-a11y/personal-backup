/**
 * One suite, both adapters.
 *
 * Both must satisfy the same TypeScript types and the same tests. Where a transport cannot
 * do something, it must throw a `not_found` AppError naming the gap — never fake a result.
 *
 * Transports are exercised through a stubbed fetch, so these run offline and assert on the
 * wire shape each adapter actually produces.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createExpressAdapter } from '../express'
import { createRpcAdapter } from '../rpc'
import { formatMoney } from '@/contract/money'
import { GAP_CODE, isAppError } from '@/contract/errors'
import { ERROR_COPY } from '@/contract/generated/error-copy'
import { asEmployeeId } from '@/contract/types'
import type { HrConsoleClient } from '@/contract/client'

interface Stub {
  status?: number
  body?: unknown
  headers?: Record<string, string>
}

function stubFetch(reply: Stub | ((url: string, init: RequestInit) => Stub)) {
  const calls: { url: string; init: RequestInit }[] = []
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    calls.push({ url: String(url), init })
    const r = typeof reply === 'function' ? reply(String(url), init) : reply
    const status = r.status ?? 200
    return {
      ok: status >= 200 && status < 300,
      status,
      headers: new Headers(r.headers ?? {}),
      text: async () => (r.body === undefined ? '' : JSON.stringify(r.body)),
      json: async () => r.body,
    } as unknown as Response
  })
  return calls
}

afterEach(() => vi.unstubAllGlobals())

const express = () => createExpressAdapter('http://localhost:3005')
const rpc = () => createRpcAdapter({ url: 'https://db.example', anonKey: 'anon' })

const ADAPTERS: readonly [string, () => HrConsoleClient][] = [
  ['express', express],
  ['rpc', rpc],
]

describe.each(ADAPTERS)('%s adapter', (name, make) => {
  it('reports its own kind', () => {
    expect(make().kind).toBe(name)
  })

  it('sends the session cookie and never a Bearer token', async () => {
    const calls = stubFetch({ body: name === 'rpc' ? {} : { data: {} } })
    await make().getMeContext()
    expect(calls[0]!.init.credentials).toBe('include')
    const headers = (calls[0]!.init.headers ?? {}) as Record<string, string>
    expect(Object.keys(headers).map((h) => h.toLowerCase())).not.toContain('authorization')
  })

  it('reads the domain code from the body, never from the HTTP status', async () => {
    // The prototype mapped 422 to validation_failed and lost the shortfall with it.
    stubFetch(
      name === 'express'
        ? { status: 422, body: { error: { code: 'budget_exhausted', details: { remaining: 1200.0, required: 2500.0 } } } }
        : { status: 200, body: { ok: false, error: 'budget_exhausted', remaining: 1200.0, required: 2500.0 } },
    )
    const client = make()
    await expect(
      client.grantAward({
        awardCode: 'SPOT',
        recipientEmployeeId: asEmployeeId('EMP-8821'),
        citation: 'Shipped it early.',
        idempotencyKey: 'k1',
      }),
    ).rejects.toSatisfy((e: unknown) => {
      if (!isAppError(e)) return false
      expect(e.appError.code).toBe('budget_exhausted')
      // The details survive normalisation — this is what the shortfall line is built from.
      expect(e.appError.details.required).toBe(2500.0)
      return true
    })
  })

  it('routes an expired session to not_authenticated, not internal', async () => {
    stubFetch(
      name === 'express'
        ? { status: 401, body: { error: { code: 'not_authenticated' } } }
        : { status: 200, body: { ok: false, error: 'not_authenticated' } },
    )
    await expect(make().getMeContext()).rejects.toSatisfy(
      (e: unknown) => isAppError(e) && e.appError.code === 'not_authenticated',
    )
  })

  it('builds Money from rupees, so ₹2,500 stays ₹2,500', async () => {
    stubFetch(
      name === 'express'
        ? { body: { data: { grant_id: 'GRT-1', status: 'issued', amount: 2500.0 } } }
        : { body: { ok: true, grant_id: 'GRT-1', status: 'issued', amount: 2500.0 } },
    )
    const grant = await make().grantAward({
      awardCode: 'SPOT',
      recipientEmployeeId: asEmployeeId('EMP-8821'),
      citation: 'Shipped it early.',
      idempotencyKey: 'k2',
    })
    expect(formatMoney(grant.amount)).toBe('₹2,500')
  })

  it('omits budget_id so the server resolves manager → department → client', async () => {
    const calls = stubFetch(
      name === 'express' ? { body: { data: { grant_id: 'G', status: 'issued' } } } : { body: { ok: true, grant_id: 'G' } },
    )
    await make().grantAward({
      awardCode: 'SPOT',
      recipientEmployeeId: asEmployeeId('EMP-8821'),
      citation: 'Shipped it early.',
      idempotencyKey: 'k3',
    })
    const body = JSON.parse(String(calls[0]!.init.body))
    expect(body).not.toHaveProperty('budget_id')
    expect(body).not.toHaveProperty('p_budget_id')
  })
})

describe('express adapter specifics', () => {
  it('reads the approval inbox, not the whole approval list', async () => {
    const calls = stubFetch({ body: { data: [] } })
    await express().listApprovalInbox({})
    expect(calls[0]!.url).toContain('/api/approvals/inbox')
  })

  it('sends the Idempotency-Key and reports a replay rather than hiding it', async () => {
    const calls = stubFetch({
      body: { data: { grant_id: 'GRT-1', status: 'issued', amount: 2500.0 } },
      headers: { 'Idempotency-Replayed': 'true' },
    })
    const grant = await express().grantAward({
      awardCode: 'SPOT',
      recipientEmployeeId: asEmployeeId('EMP-8821'),
      citation: 'Shipped it early.',
      idempotencyKey: 'abc-123',
    })
    expect((calls[0]!.init.headers as Record<string, string>)['Idempotency-Key']).toBe('abc-123')
    // The prototype sends the key and ignores the header, so a retry looks like a new grant.
    expect(grant.replayed).toBe(true)
  })

  it('paginates with a cursor and never an offset', async () => {
    const calls = stubFetch({ body: { data: [], next_cursor: 'c2', has_more: true } })
    const page = await express().listEmployees({ q: 'rahul' }, { limit: 500, cursor: 'c1' })
    const url = calls[0]!.url
    expect(url).toContain('cursor=c1')
    // Clamped to the documented maximum.
    expect(url).toContain('limit=200')
    expect(url).not.toContain('offset')
    expect(page.nextCursor).toBe('c2')
    expect(page.hasMore).toBe(true)
  })

  it('keeps a non-JSON proxy response as a transport fault, not a domain code', async () => {
    stubFetch({ status: 502, body: undefined })
    await expect(express().getMeContext()).rejects.toSatisfy((e: unknown) => {
      if (!isAppError(e)) return false
      expect(e.appError.code).toBe('internal')
      expect(e.appError.transport?.status).toBe(502)
      return true
    })
  })

  it('sends the export kind as an enum value', async () => {
    const calls = stubFetch({ status: 202, body: { data: { id: 'EXP-1', status: 'queued' } } })
    const job = await express().startExport('reward_grants', '2026-Q3')
    expect(JSON.parse(String(calls[0]!.init.body)).kind).toBe('reward_grants')
    expect(job.status).toBe('queued')
  })
})

describe('rpc adapter specifics', () => {
  it('addresses the award by code, so no uuid lookup table is needed', async () => {
    const calls = stubFetch({ body: { ok: true, grant_id: 'G', status: 'issued' } })
    await rpc().grantAward({
      awardCode: 'SPOT',
      recipientEmployeeId: asEmployeeId('EMP-8821'),
      citation: 'Shipped it early.',
      idempotencyKey: 'k',
    })
    expect(calls[0]!.url).toContain('/rpc/give_reward_by_code')
    expect(JSON.parse(String(calls[0]!.init.body)).p_award_code).toBe('SPOT')
  })

  it('keeps a PostgREST SQLSTATE as a transport fault, never as a domain code', async () => {
    stubFetch({ status: 400, body: { code: '22P02', message: 'invalid input syntax', hint: null } })
    await expect(rpc().getGrantableAwards()).rejects.toSatisfy((e: unknown) => {
      if (!isAppError(e)) return false
      expect(e.appError.code).toBe('internal')
      expect(e.appError.transport?.code).toBe('22P02')
      return true
    })
  })

  it('reads my_grantable() rather than recomputing what may be given', async () => {
    const calls = stubFetch({
      body: [
        {
          rule_id: 'R1',
          award_code: 'SPOT',
          award_label: 'Spot award',
          value_kind: 'money',
          value_amount: 2500.0,
          budget_remaining: 47500.0,
          awards_remaining: null,
          requires_approval: true,
        },
      ],
    })
    const rows = await rpc().getGrantableAwards()
    expect(calls[0]!.url).toContain('/rpc/my_grantable')
    expect(formatMoney(rows[0]!.budgetRemaining)).toBe('₹47,500')
    // null means uncapped, not zero and not unknown.
    expect(rows[0]!.awardsRemaining).toBeNull()
  })

  it('names the gap instead of faking a result', async () => {
    await expect(rpc().listApprovalInbox({})).rejects.toSatisfy((e: unknown) => {
      if (!isAppError(e)) return false
      // A known gap is client-origin and distinct from not_found (the server looked and
      // found nothing) and from internal (something broke). It reads as "not built yet".
      expect(e.appError.code).toBe(GAP_CODE)
      expect(e.appError.kind).toBe('info')
      expect(e.appError.retryable).toBe(false)
      expect(String(e.appError.message)).toMatch(/no function reads the inbox back/)
      return true
    })
  })

  it('keeps the gap code out of the server catalogue', () => {
    // Nothing generated from public.error_catalogue may collide with it.
    expect(Object.keys(ERROR_COPY)).not.toContain(GAP_CODE)
  })

  it('returns the empty, honest answer when auth is not wired', async () => {
    // What the live database actually returns today for every caller.
    stubFetch({ body: { roles: [], permissions: [], modules: { flexi: false, rewards: false }, client: null, employee: null } })
    const me = await rpc().getMeContext()
    expect(me.permissions).toEqual([])
    expect(me.modules.rewards).toBe(false)
  })
})
