/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "express" | "rpc" — the one switch that chooses an adapter. */
  readonly VITE_ADAPTER?: string
  readonly VITE_EXPRESS_BASE_URL?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Dev-only failure panel. Never enabled in a production build. */
  readonly VITE_DEV_PANEL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
