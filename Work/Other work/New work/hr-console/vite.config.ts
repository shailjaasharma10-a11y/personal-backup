import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: {
      // Express transport in local dev. The RPC transport talks to Supabase directly.
      '/api': { target: 'http://localhost:3005', changeOrigin: true },
    },
  },
})
