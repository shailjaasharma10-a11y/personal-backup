/**
 * The one config switch.
 *
 * Screens import `useClient()` from app/ClientProvider, never an adapter. If a screen
 * imports from this file, that is the bug the prototype shipped: a LIVE flag with 235 call
 * sites reading the in-memory store around it.
 */
import type { HrConsoleClient } from '@/contract/client'
import { createExpressAdapter } from './express'
import { createRpcAdapter } from './rpc'

export type AdapterKind = 'express' | 'rpc'

const env = import.meta.env

export function resolveAdapterKind(): AdapterKind {
  const v = String(env.VITE_ADAPTER ?? 'rpc').toLowerCase()
  if (v !== 'express' && v !== 'rpc') {
    throw new Error(`VITE_ADAPTER must be "express" or "rpc", got "${v}".`)
  }
  return v
}

export function createClient(kind: AdapterKind = resolveAdapterKind()): HrConsoleClient {
  if (kind === 'express') {
    const base = String(env.VITE_EXPRESS_BASE_URL ?? '')
    if (!base) throw new Error('VITE_EXPRESS_BASE_URL is required when VITE_ADAPTER=express.')
    return createExpressAdapter(base.replace(/\/$/, ''))
  }
  const url = String(env.VITE_SUPABASE_URL ?? '')
  const anonKey = String(env.VITE_SUPABASE_ANON_KEY ?? '')
  if (!url) {
    throw new Error('VITE_SUPABASE_URL is required when VITE_ADAPTER=rpc.')
  }
  // A relative URL means the dev proxy is in front, holding a server key the browser must
  // never see. Any absolute URL is a direct call, and that needs the anon key here.
  const proxied = url.startsWith('/')
  if (!proxied && !anonKey) {
    throw new Error(
      'VITE_SUPABASE_ANON_KEY is required when VITE_ADAPTER=rpc talks to Supabase directly. ' +
        'It must be the anon key — never service_role, which would be readable by every visitor.',
    )
  }
  return createRpcAdapter({ url: url.replace(/\/$/, ''), anonKey })
}

export type { HrConsoleClient }
