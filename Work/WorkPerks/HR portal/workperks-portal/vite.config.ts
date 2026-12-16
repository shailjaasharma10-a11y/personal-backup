import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Carbon ships CSS anchor-positioning (`@position-try`) that Vite 8's
    // default lightningcss minifier cannot parse. esbuild handles it.
    cssMinify: 'esbuild',
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Carbon's Sass emits a large number of deprecation warnings from its
        // own internals; silencing them keeps our own output readable.
        quietDeps: true,
        silenceDeprecations: ['global-builtin', 'import'],
      },
    },
  },
});
