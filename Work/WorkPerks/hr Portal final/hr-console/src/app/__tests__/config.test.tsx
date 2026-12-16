/**
 * What happens when the console is misconfigured.
 *
 * This is the state the repo is in right now: VITE_SUPABASE_ANON_KEY is deliberately empty,
 * because the only key available here is a service_role key and that must never reach a
 * browser bundle. The app must say so readably rather than showing a blank page.
 */
import { describe, expect, it, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ConfigError } from '../ConfigError'
import { createClient } from '@/adapters'

afterEach(() => vi.unstubAllEnvs())

describe('configuration', () => {
  it('refuses to build an rpc client with no URL at all', () => {
    vi.stubEnv('VITE_ADAPTER', 'rpc')
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    expect(() => createClient()).toThrow(/VITE_SUPABASE_URL is required/)
  })

  it('refuses an express client without a base url', () => {
    vi.stubEnv('VITE_ADAPTER', 'express')
    vi.stubEnv('VITE_EXPRESS_BASE_URL', '')
    expect(() => createClient()).toThrow(/VITE_EXPRESS_BASE_URL is required/)
  })

  it('allows an empty browser key when the dev proxy is in front', () => {
    // A relative URL means the request goes to our own dev server, which attaches a SERVER
    // key the browser must never hold. Requiring an anon key here would be wrong.
    vi.stubEnv('VITE_ADAPTER', 'rpc')
    vi.stubEnv('VITE_SUPABASE_URL', '/db')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    expect(() => createClient()).not.toThrow()
    expect(createClient().kind).toBe('rpc')
  })

  it('still demands an anon key for a direct connection', () => {
    vi.stubEnv('VITE_ADAPTER', 'rpc')
    vi.stubEnv('VITE_SUPABASE_URL', 'https://db.example')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    expect(() => createClient()).toThrow(/never service_role/)
  })

  it('rejects an adapter name that is neither', () => {
    vi.stubEnv('VITE_ADAPTER', 'graphql')
    expect(() => createClient()).toThrow(/must be "express" or "rpc"/)
  })

  it('shows the reason and the anon-key warning, not a blank page', () => {
    render(<ConfigError error={new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required when VITE_ADAPTER=rpc.')} />)
    expect(screen.getByText('The console is not configured')).toBeTruthy()
    expect(screen.getByText(/VITE_SUPABASE_ANON_KEY are required/)).toBeTruthy()
    // The thing that must not be got wrong is stated on the screen that blocks it.
    expect(screen.getByText(/must be the anon key/i)).toBeTruthy()
  })
})
