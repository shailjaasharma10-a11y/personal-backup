/* ============================================================================
   The policy reader's core: the instructions, the output shape, and the call.

   Shared by the two places that run it —
     ask/policy-reader.mjs        the local service, for the portal on a laptop
     deploy/api/policy-reader.js  the Vercel function, for the hosted portal
   — so the prompt and the schema cannot drift apart between them. The caller
   passes its own Anthropic client; nothing here holds a key.

   The leading underscore keeps Vercel from serving this file as a route.
   ========================================================================== */

export const MODEL = process.env.READER_MODEL || 'claude-opus-5'

/* Byte-stable: no dates, no per-request text. The document and the portal's
   own names go in the user turn, after it. */
export const SYSTEM = `You read HR policy documents for an Indian company's rewards portal and return
what they say as structured data. The portal shows HR every figure you return
next to the sentence it came from, and HR approves it before anything is saved.
So accuracy and traceability matter more than completeness: return only what
the document actually states, never infer or invent a figure.

A document may be a recognition and rewards policy (named awards and their
values, department or team budgets, approval rules), a flexible benefits
allowance grid (an amount per band or grade per benefit category), both, or
neither.

For every item, "source" is the shortest verbatim passage from the document
that states it — copied exactly, not paraphrased. For a table row, copy the row.

Amounts are in rupees as plain numbers. Convert Indian notation: "6 lakh",
"6L", "Rs 6,00,000", "INR 600000" and "₹6.00L" are all 600000; "75k" is 75000;
"1.5 crore" is 15000000.

Awards: a named award with a fixed value. requires_approval is true only if
the document says that award (or awards above a threshold it exceeds) needs
sign-off; false if it says the award needs none.

Budgets: an amount a department, team or function may spend on recognition,
and the period it covers (quarterly, monthly or annual). If a department in
the document is one of the portal's departments under another name, set
"department" to the portal's exact name; otherwise use the document's name.

Rules: "threshold" (awards above an amount need approval; give the amount),
"no_self_award" (no self-nomination / approving your own award),
"no_leaver_award" (no awards to leavers or people serving notice), or "other"
for any other recognition rule the document states. text is the rule in the
document's words.

Band grid: one entry per band or grade, with the amount per benefit category
and the band's stated total if the document gives one. Map each band to the
portal's band code when it is clearly the same band; otherwise use the
document's code or name. Map each category to the portal's category label when
it is clearly the same thing; otherwise use the document's label.

If something is ambiguous — a figure with no period, two amounts for one
award — leave it out and say so in "notes".`

const num = { type: ['number', 'null'] }
export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['doc_type', 'awards', 'budgets', 'rules', 'grid', 'notes'],
  properties: {
    doc_type: { type: 'string', enum: ['recognition_policy', 'band_grid', 'both', 'other'] },
    awards: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['label', 'amount', 'requires_approval', 'source'],
      properties: { label: { type: 'string' }, amount: { type: 'number' },
        requires_approval: { type: 'boolean' }, source: { type: 'string' } } } },
    budgets: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['department', 'amount', 'period', 'source'],
      properties: { department: { type: 'string' }, amount: { type: 'number' },
        period: { type: 'string', enum: ['quarterly', 'monthly', 'annual'] }, source: { type: 'string' } } } },
    rules: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['kind', 'amount', 'text'],
      properties: { kind: { type: 'string', enum: ['threshold', 'no_self_award', 'no_leaver_award', 'other'] },
        amount: num, text: { type: 'string' } } } },
    grid: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['band', 'band_label', 'stated_total', 'cells', 'source'],
      properties: { band: { type: 'string' }, band_label: { type: 'string' }, stated_total: num,
        source: { type: 'string' },
        cells: { type: 'array', items: { type: 'object', additionalProperties: false,
          required: ['category', 'amount'],
          properties: { category: { type: 'string' }, amount: { type: 'number' } } } } } } },
    notes: { type: 'array', items: { type: 'string' } }
  }
}

function documentBlock(file) {
  const pdf = file.media_type === 'application/pdf' || /\.pdf$/i.test(file.name || '')
  if (pdf) return { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: file.data } }
  // Text, markdown, CSV: sent as a plain-text document.
  const text = Buffer.from(file.data, 'base64').toString('utf8')
  return { type: 'document', source: { type: 'text', media_type: 'text/plain', data: text } }
}

export class ReaderError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code }
}

/* What has been found so far, counted from the JSON as Claude writes it. Each
   section has a key no other section uses, so counting that key between one
   section's name and the next counts that section's items. */
function countSoFar(text) {
  const at = k => { const i = text.indexOf('"' + k + '"'); return i === -1 ? Infinity : i }
  const between = (from, to, key) => {
    const a = at(from); if (a === Infinity) return 0
    const b = Math.min(to.map(at).reduce((m, x) => Math.min(m, x > a ? x : Infinity), Infinity), text.length)
    return (text.slice(a, b).match(new RegExp('"' + key + '"\\s*:', 'g')) || []).length
  }
  const all = ['awards', 'budgets', 'rules', 'grid', 'notes']
  return { awards: between('awards', all, 'requires_approval'), budgets: between('budgets', all, 'period'),
    rules: between('rules', all, 'kind'), bands: between('grid', all, 'band_label') }
}

/** Reads one document. Throws ReaderError with an HTTP status and a code the portal understands.
    onProgress, if given, is called as Claude works: {stage, thinking?, found?, elapsed_ms}. */
export async function readDocument(client, file, portal = {}, onProgress = () => {}) {
  const t0 = Date.now()
  const tell = (o) => { try { onProgress(Object.assign({ elapsed_ms: Date.now() - t0 }, o)) } catch (e) {} }
  const context = 'The portal already has these (use these exact names when a figure clearly belongs to one):\n' +
    'Departments: ' + (portal.departments || []).join(', ') + '\n' +
    'Bands: ' + (portal.bands || []).map(b => b.code + ' (' + b.label + ')').join(', ') + '\n' +
    'Benefit categories: ' + (portal.heads || []).join(', ') + '\n\n' +
    'Read the attached document' + (file.name ? ' (' + file.name + ')' : '') + ' and return what it says.'

  let msg
  try {
    tell({ stage: 'sent' })
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      // Summarised so the portal can show what Claude is working through while it reads.
      thinking: { type: 'adaptive', display: 'summarized' },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      output_config: { format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{ role: 'user', content: [documentBlock(file), { type: 'text', text: context }] }]
    })
    let text = '', thought = '', last = '', lastThink = 0
    for await (const ev of stream) {
      if (ev.type === 'message_start') tell({ stage: 'reading' })
      else if (ev.type === 'content_block_start' && ev.content_block.type === 'thinking') tell({ stage: 'thinking' })
      else if (ev.type === 'content_block_start' && ev.content_block.type === 'text') tell({ stage: 'writing', found: countSoFar('') })
      else if (ev.type === 'content_block_delta' && ev.delta.type === 'thinking_delta') {
        thought += ev.delta.thinking
        // At most every 1.5 s, the latest line of the summary.
        if (Date.now() - lastThink > 1500) {
          lastThink = Date.now()
          const line = thought.trim().split(/\n+/).pop().slice(-160)
          if (line) tell({ stage: 'thinking', thinking: line })
        }
      } else if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
        text += ev.delta.text
        const found = countSoFar(text), key = JSON.stringify(found)
        if (key !== last) { last = key; tell({ stage: 'writing', found }) }
      }
    }
    msg = await stream.finalMessage()
  } catch (e) {
    const noKey = e && (e.status === 401 || /authentication method|api[_ -]?key/i.test(e.message || ''))
    if (noKey) throw new ReaderError('The document reader has no API key. Set ANTHROPIC_API_KEY where it runs.', 401, 'no_key')
    throw new ReaderError(e && e.message ? e.message : 'The document could not be read.', e && e.status >= 400 && e.status < 600 ? e.status : 502, 'read_failed')
  }

  if (msg.stop_reason === 'refusal') {
    throw new ReaderError('The document could not be read (declined' +
      (msg.stop_details && msg.stop_details.category ? ': ' + msg.stop_details.category : '') + ').', 422, 'declined')
  }
  if (msg.stop_reason === 'max_tokens') {
    throw new ReaderError('The document is too long to read in one go. Split it and upload each part.', 413, 'too_long')
  }
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return { result: JSON.parse(text), model: msg.model }
}
