import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

/**
 * Dev proxy.
 *
 * The service_role key is a SERVER key: it bypasses RLS completely. It must never be put in
 * a VITE_* variable, because those are inlined into the client bundle and would hand every
 * visitor full read/write on the database.
 *
 * So the dev server holds it instead. The browser calls same-origin `/db/rest/v1/...`, this
 * proxy attaches the key, and the key stays in the Node process. `server.proxy` only exists
 * in dev, so there is no way for this path to end up in a production build.
 *
 * For a real deployment the browser gets the anon key and talks to Supabase directly, with
 * RLS and a cookie session doing the work this proxy stands in for.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.SUPABASE_URL
  const key = env.SUPABASE_SERVICE_KEY || env.SUPABASE_ANON_KEY

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy:
        target && key
          ? {
              '/db': {
                target,
                changeOrigin: true,
                rewrite: (p: string) => p.replace(/^\/db/, ''),
                configure: (proxy) => {
                  proxy.on('proxyReq', (proxyReq) => {
                    // Attached here, server-side. Never sent to the browser.
                    proxyReq.setHeader('apikey', key)
                    proxyReq.setHeader('Authorization', `Bearer ${key}`)
                  })
                },
              },
            }
          : undefined,
    },
  }
})
