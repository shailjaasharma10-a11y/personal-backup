// Builds the Stageshow demos into one script and one stylesheet that build.py inlines into the page.
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const here = dirname(fileURLToPath(import.meta.url))
const skill = resolve(here, '../../../.agents/skills/stageshow')
const req = createRequire(resolve(skill, 'package.json'))
const react = (await import(req.resolve('@vitejs/plugin-react'))).default
export default {
  root: here,
  plugins: [react()],
  resolve: { alias: { react: resolve(skill, 'node_modules/react'), 'react-dom': resolve(skill, 'node_modules/react-dom'), 'lucide-react': resolve(skill, 'node_modules/lucide-react') } },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: resolve(here, 'dist'), emptyOutDir: true, cssCodeSplit: false, minify: true,
    lib: { entry: resolve(here, 'main.tsx'), name: 'PdStage', formats: ['iife'], fileName: () => 'stage.js', cssFileName: 'stage' },
    rollupOptions: { output: { assetFileNames: 'stage.[ext]' } },
  },
}
