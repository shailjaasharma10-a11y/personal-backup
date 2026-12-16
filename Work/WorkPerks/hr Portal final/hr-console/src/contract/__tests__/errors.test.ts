import { describe, expect, it } from 'vitest'
import { domainError, transportError } from '../errors'
import { ERROR_COPY } from '../generated/error-copy'

describe('error normalisation', () => {
  it('carries the catalogue copy for a known code', () => {
    const e = domainError('budget_exhausted', { remaining: 1200, required: 2500 })
    expect(e.title).toBe(ERROR_COPY.budget_exhausted!.title)
    expect(e.retryable).toBe(false)
    // The shortfall details survive. The prototype mapped 422 to validation_failed and
    // swallowed exactly this.
    expect(e.details.required).toBe(2500)
  })

  it('keeps budget_exhausted distinct from validation_failed', () => {
    expect(domainError('budget_exhausted').code).not.toBe('validation_failed')
    expect(ERROR_COPY.budget_exhausted!.http_status).toBe(422)
    expect(ERROR_COPY.validation_failed!.http_status).toBe(400)
  })

  it('knows not_authenticated so an expired session can route to sign-in', () => {
    // The prototype let 401 fall through to internal, so it never did.
    const e = domainError('not_authenticated')
    expect(e.code).toBe('not_authenticated')
    expect(ERROR_COPY.not_authenticated!.http_status).toBe(401)
  })

  it('has copy for the two codes the catalogue does not carry', () => {
    expect(ERROR_COPY.department_not_empty!.source).toBe('catalogue')
    expect(ERROR_COPY.already_exists!.source).toBe('prototype')
    // Agreed 31 Aug 2026. Local only until the backend adds it to error_catalogue.
    expect(ERROR_COPY.compliance_open!.source).toBe('agreed')
    expect(ERROR_COPY.compliance_open!.detail_keys).toContain('issues')
  })

  it('carries the agreed compliance_open copy and its issue list', () => {
    const e = domainError('compliance_open', { issues: ['PAN not verified', 'GSTIN expired'] })
    expect(e.title).toBe('There are open compliance items')
    expect(e.message).toBe('This cannot go ahead until the items below are cleared.')
    expect(e.retryable).toBe(false)
    expect(e.details.issues).toHaveLength(2)
  })

  it('marks retryable codes from the catalogue, not from a guess', () => {
    expect(domainError('rate_limited').retryable).toBe(true)
    expect(domainError('internal').retryable).toBe(true)
    expect(domainError('permission_denied').retryable).toBe(false)
  })

  it('surfaces an unknown code instead of inventing copy for it', () => {
    const e = domainError('brand_new_code')
    expect(e.code).toBe('brand_new_code')
    expect(e.message).toMatch(/does not have copy for/)
  })

  it('keeps a PostgREST SQLSTATE as transport, never as a domain code', () => {
    const e = transportError({ code: '23505', status: 409 })
    expect(e.code).toBe('internal')
    expect(e.transport?.code).toBe('23505')
  })
})
