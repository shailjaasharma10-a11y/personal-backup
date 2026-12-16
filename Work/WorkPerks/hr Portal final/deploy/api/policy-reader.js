/**
 * The policy reader, hosted. POST /api/policy-reader
 *
 * The hosted twin of ask/policy-reader.mjs: Policy intake sends the uploaded
 * document here, this sends it to Claude, and the portal gets back its own
 * shape — awards, budgets, rules, band grid, each with the sentence it came
 * from. The prompt and the schema live in _reader-core.js, shared with the
 * local service.
 *
 * Configure in Vercel (Settings -> Environment Variables):
 *   ANTHROPIC_API_KEY    required. Unset, this answers 401 no_key and the
 *                        portal falls back to its built-in reader, saying so.
 *   READER_PASSCODE      recommended. Set, a request without the matching
 *                        x-reader-key is refused; the upload screen asks for it
 *                        once and remembers it in that browser. Deliberately NOT
 *                        PORTAL_PASSPHRASE: entering that switches the portal to
 *                        the live database, where the setup flow's functions do
 *                        not exist yet, so sharing it would break setup.
 *
 * It sees one document and the names of the portal's departments, bands and
 * benefit categories. It never sees an employee, and it has no database access.
 *
 * On a public URL, anyone who finds it can spend the API key's credit. The
 * same-site check below stops other websites calling it from a browser; it
 * does not stop a script. Set READER_PASSCODE, or turn on Vercel Deployment
 * Protection, before sharing the link widely.
 */
import Anthropic from '@anthropic-ai/sdk'
import { readDocument, ReaderError, MODEL } from './_reader-core.js'

// Vercel refuses request bodies over 4.5 MB. The file arrives base64-encoded
// (a third larger), so about 3.3 MB of PDF is the most that fits.
const MAX_FILE_BYTES = 3.3 * 1024 * 1024

let client = null

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, model: MODEL, configured: !!process.env.ANTHROPIC_API_KEY,
      protected: !!process.env.READER_PASSCODE })
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false, message: 'Use POST.' })

  // Same-site only, when the browser says where it came from.
  const origin = req.headers.origin
  if (origin && req.headers.host && new URL(origin).host !== req.headers.host) {
    return res.status(403).json({ ok: false, code: 'forbidden', message: 'Not from this site.' })
  }
  const passcode = process.env.READER_PASSCODE
  if (passcode && req.headers['x-reader-key'] !== passcode) {
    return res.status(401).json({ ok: false, code: 'locked',
      message: req.headers['x-reader-key'] ? 'That reader passcode is not right.' : 'The document reader needs its passcode.' })
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(401).json({ ok: false, code: 'no_key',
      message: 'The document reader has no API key on this site yet (ANTHROPIC_API_KEY is not set in Vercel).' })
  }

  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body
  const file = body && body.file
  if (!file || !file.data) return res.status(400).json({ ok: false, code: 'bad_request', message: 'No file.' })
  if (file.data.length * 0.75 > MAX_FILE_BYTES) {
    return res.status(413).json({ ok: false, code: 'too_big', message: 'The hosted reader takes files up to about 3 MB.' })
  }

  /* One JSON object per line, as they happen: progress while Claude reads,
     then the result or the error. The portal shows the progress live. */
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/x-ndjson')
  const line = o => res.write(JSON.stringify(o) + '\n')
  try {
    client = client || new Anthropic()
    const out = await readDocument(client, file, body.portal || {}, p => line({ type: 'progress', ...p }))
    line({ type: 'result', ok: true, ...out })
  } catch (e) {
    line(e instanceof ReaderError ? { type: 'error', ok: false, code: e.code, message: e.message }
      : { type: 'error', ok: false, code: 'read_failed', message: 'The document could not be read.' })
  }
  res.end()
}

function safeJson(s) { try { return JSON.parse(s) } catch { return null } }
