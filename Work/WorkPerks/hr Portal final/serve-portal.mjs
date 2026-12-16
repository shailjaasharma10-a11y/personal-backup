#!/usr/bin/env node
/* Serves deploy/public with caching turned OFF.
   python -m http.server answers 304 from Last-Modified, so a browser that saw
   the portal before a change keeps showing the old one — which looks exactly
   like a feature failing to appear. */
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

// fileURLToPath, not .pathname — this directory has a space in its name and
// .pathname hands back "I%20have%20no%20brain", which resolves to nothing.
const ROOT = fileURLToPath(new URL('./deploy/public/', import.meta.url))
const PORT = Number(process.env.PORT || 5180)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }

http.createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0])
  if (p.endsWith('/')) p += 'index.html'
  const file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ''))
  try {
    await stat(file)
    const body = await readFile(file)
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Pragma': 'no-cache', 'Expires': '0'
    })
    res.end(body)
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found') }
}).listen(PORT, () => console.log('\n  portal  http://localhost:' + PORT + '   (no-cache)\n'))
