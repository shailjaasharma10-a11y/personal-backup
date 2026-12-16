/**
 * Shown when the app cannot build a client at all — a missing or wrong environment value.
 *
 * This is a developer-facing screen, not a product one: it is the only case where naming
 * the variable is more useful than any amount of plain English.
 */
export function ConfigError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error)
  return (
    <div style={{ maxWidth: 560, margin: '12vh auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 400, margin: '0 0 12px' }}>The console is not configured</h1>
      <div className="msg m-bad" role="alert">
        <span className="ic" aria-hidden="true">!</span>
        <div>
          <div className="t">{message}</div>
          <div className="s" style={{ marginTop: 8 }}>
            Copy <span className="ref">.env.example</span> to <span className="ref">.env.local</span> and fill it in,
            then restart the dev server.
          </div>
        </div>
      </div>
      <p className="dim" style={{ lineHeight: '20px', marginTop: 20 }}>
        <b>VITE_SUPABASE_ANON_KEY must be the anon key.</b> It is inlined into the browser
        bundle, so a service_role key there would be readable by every visitor and would
        bypass RLS completely. Supabase dashboard → Project Settings → API → "anon public".
      </p>
    </div>
  )
}
