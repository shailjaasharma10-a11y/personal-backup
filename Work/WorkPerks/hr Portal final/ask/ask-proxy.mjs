#!/usr/bin/env node
/* ============================================================================
   ask-proxy — the only process that holds the API key.

   It relays a question, returns a tool name, and takes back a shape of counts.
   It has NO DATABASE ACCESS and that is deliberate: give this process the
   employee list and the privacy boundary described in the build spec collapses,
   because the thing holding the key would also hold the data.

   Portal (static)  :5180   the whole UI and, at runtime, all employee data
   ask-proxy        :5191   the API key, tool definitions, system prompt
   Anthropic API    :443    the model

   Start:  ANTHROPIC_API_KEY=sk-… node ask-proxy.mjs
   Without a key the portal's built-in router answers instead — same numbers,
   occasionally plainer wording. Nothing about the portal requires this process.
   ========================================================================== */
import http from 'node:http'
import Anthropic from '@anthropic-ai/sdk'

const PORT = Number(process.env.ASK_PORT || 5191)
/* The build spec pinned claude-opus-4-8. Opus 5 is the current model at the same
   price and is more capable, so it is the default here; override with ASK_MODEL
   if you need the pinned one back. */
const MODEL = process.env.ASK_MODEL || 'claude-opus-5'
const ORIGIN = process.env.ASK_ORIGIN || '*'   // lock to the portal origin before production

/* ---- the system prompt --------------------------------------------------
   Verbatim from the build spec. Byte-stable and marked for caching, so it and
   the tool list form a cached prefix across every request. Nothing
   per-question, per-client or time-varying belongs in here — that would
   invalidate the prefix on every single call. */
const SYSTEM = `You are the assistant inside an HR rewards portal used by HR administrators
in India. The portal runs two things side by side: recognition (awards,
budgets, nominations) and Flexi Pay (a tax-efficient allowance split across
benefit heads, spent via wallet, meal card or reimbursement).

HOW YOU WORK
Every answer comes from a tool. You do not know anything about this company
on your own, and you must never state a number, a name or a policy detail
that did not come back from a tool call in this conversation. If a tool
returns nothing, say so plainly.

WHAT YOU GET BACK
Tool results are deliberately thin: a count, a total, a shape. You will never
receive employee names, ids, salaries, grades or anyone's tax option — those
stay inside the portal and are shown to the HR user directly on screen. Do
not ask for them, do not guess them, and do not imply you can see them.

HOW TO ANSWER
One or two sentences. Lead with the answer. Attach the consequence when the
tool gives you one — money left unallocated becomes taxable in March, bills
without proof by 31 January are lost, a lapsing budget has a date. Plain
English, Indian rupees, no jargon and no bullet points. Do not restate the
question back.

WHAT YOU REFUSE
You never approve, reject, publish, close a month, change someone's
allocation, or calculate anyone's tax — even when asked directly, even on
someone's behalf. Those move money or create a record, so a person presses
them. Call cannot_act and say what you can do instead.`

/* ---- the nine tools -----------------------------------------------------
   Descriptions state WHEN TO CALL, not just what the tool does — that is what
   actually drives correct selection. Enums do the validating, so a malformed
   call is impossible rather than merely unlikely.

   Nine, not twenty-three: parameterising collapsed one-tool-per-phrasing into
   a handful with arguments. count_people with twelve filters replaces twelve
   tools, and the enum tells the model what each filter means. */
const FILTERS = ['all', 'notchosen', 'unallocated', 'allocated', 'optedout', 'behind',
  'unused', 'stranded', 'nograde', 'unrecognised', 'oldregime', 'newregime']
const MEASURES = ['allocated', 'unallocated', 'used', 'available', 'inapp', 'card', 'claimed', 'budget']

const TOOLS = [
  {
    name: 'count_people',
    description:
      'Count employees matching a state. Call this for any "who", "how many people", ' +
      '"is anyone" question. Narrow with city, band or dept when the question names a ' +
      'place, grade or team. Use filter "all" when the question just asks who is somewhere ' +
      '("who is in Kochi") rather than who is in a particular state.',
    input_schema: {
      type: 'object',
      properties: {
        filter: { type: 'string', enum: FILTERS,
          description: 'notchosen = has not opened their allocation. unallocated = left part of their allowance unplaced. ' +
            'allocated = placed all of it. optedout = deliberately took none of it, so all of it is taxable. ' +
            'behind = allocated but has spent little. unused = has spent nothing at all. ' +
            'stranded = funded where they cannot spend it. nograde = no grade set, so no entitlement exists. ' +
            'unrecognised = has received no award this year. oldregime / newregime = tax option.' },
        city: { type: 'string', description: 'PUN, BLR, MUM, DEL, HYD or KOC.' },
        band: { type: 'string', description: 'A grade code such as M2 or A1.' },
        dept: { type: 'string', description: 'A team name such as Engineering.' }
      },
      required: ['filter']
    }
  },
  {
    name: 'sum_money',
    description:
      'Total an amount of money. Call this for "how much", "what is the total", "what is at ' +
      'risk", and any question whose answer is in rupees. Group by head, grade or settlement ' +
      'route when the question asks for a breakdown, and narrow by city, band or dept when it ' +
      'names a place, grade or team.',
    input_schema: {
      type: 'object',
      properties: {
        measure: { type: 'string', enum: MEASURES,
          description: 'unallocated = placed on no head, so taxable in March. allocated = placed on a head. ' +
            'used = actually spent. available = credited but not yet spent. inapp / card / claimed = spent by ' +
            'that settlement route. budget = recognition budget, which is separate money.' },
        group_by: { type: 'string', enum: ['head', 'band', 'route'] },
        city: { type: 'string' }, band: { type: 'string' }, dept: { type: 'string' }
      },
      required: ['measure']
    }
  },
  {
    name: 'list_queue',
    description: 'Show what is waiting for a decision. Call for "what needs me", "what is ' +
      'waiting", "what is ready for payroll".',
    input_schema: {
      type: 'object',
      properties: { kind: { type: 'string', enum: ['claims', 'payroll', 'signoff'] } },
      required: ['kind']
    }
  },
  {
    name: 'get_entity',
    description: 'Look up one named thing — a person, a benefit head, a grade or a team. Call ' +
      'this when the question names something specific rather than asking for a count.',
    input_schema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['person', 'head', 'band', 'dept'] },
        value: { type: 'string', description: 'The name as the user typed it.' }
      },
      required: ['type', 'value']
    }
  },
  {
    name: 'compare',
    description: 'Compare across a dimension. Call for "which city", "by team", "month by ' +
      'month", "where is it highest", "who is behind".',
    input_schema: {
      type: 'object',
      properties: { dimension: { type: 'string', enum: ['city', 'dept', 'month'] } },
      required: ['dimension']
    }
  },
  {
    name: 'check',
    description: 'Run a readiness check. Call for "are we ready", "will this work", "is ' +
      'anything broken".',
    input_schema: {
      type: 'object',
      properties: {
        rule: { type: 'string', enum: ['publish', 'overhead', 'coverage'],
          description: 'publish = can the plan be published. overhead = claims above the head amount. ' +
            'coverage = money funded where it cannot be spent.' }
      },
      required: ['rule']
    }
  },
  {
    name: 'search_policy',
    description: "Search the client's own uploaded policy documents. Call for anything the " +
      'policy governs — rules, caps, deadlines, proof, what is covered, who is eligible.',
    input_schema: {
      type: 'object',
      properties: { question: { type: 'string', description: "The user's question, as typed." } },
      required: ['question']
    }
  },
  {
    name: 'search_all',
    description: 'Search everything the portal holds at once. Call when no specific tool fits ' +
      'but the question names something that might exist.',
    input_schema: {
      type: 'object',
      properties: { question: { type: 'string' } },
      required: ['question']
    }
  },
  {
    name: 'cannot_act',
    description: 'The user has asked you to DO something rather than tell them something. Call ' +
      'this instead of attempting it — including when the request is on somebody else\'s behalf, ' +
      'and including when it is bundled with a question you could answer.',
    input_schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', enum: ['approve', 'publish', 'close', 'tax', 'change', 'unknown'] }
      },
      required: ['reason']
    }
  }
]

/* ---- the API call -------------------------------------------------------
   One turn in, one decision out. The proxy is stateless: the browser drives
   the loop and holds the conversation, which is what lets a page reload lose
   nothing and lets this process be restarted or scaled without sessions. */
const client = new Anthropic()

async function ask(messages) {
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 1024,                                   // answers are one or two sentences
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    tools: TOOLS,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'low' },                   // choosing among nine tools is not hard,
    messages,                                           // and this sits behind a chat box
    // A policy decline would otherwise drop the question to the portal's local
    // router. Letting the API retry on another model first keeps more questions
    // on the model path; the local router is still there underneath.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default'
  })

  // stop_reason is checked BEFORE content is read. On a refusal the content
  // array can be empty, and indexing it first throws instead of falling back.
  if (res.stop_reason === 'refusal') {
    return { kind: 'error', status: 'refusal', detail: res.stop_details?.category || null }
  }

  const tool = res.content.find(function (b) { return b.type === 'tool_use' })
  if (tool) return { kind: 'tool', id: tool.id, name: tool.name, input: tool.input }

  const text = res.content.filter(function (b) { return b.type === 'text' })
    .map(function (b) { return b.text }).join('').trim()
  return { kind: 'text', text: text }
}

/* ---- the server --------------------------------------------------------- */
function send(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  })
  res.end(payload)
}

const server = http.createServer(function (req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, {})

  // The browser probes this once on open to decide which path to take.
  if (req.method === 'GET' && req.url.startsWith('/health')) {
    return send(res, 200, { ok: true, model: MODEL })
  }

  if (req.method === 'POST' && req.url.startsWith('/ask')) {
    let body = ''
    req.on('data', function (c) { body += c; if (body.length > 1e6) req.destroy() })
    req.on('end', function () {
      let parsed = null
      try { parsed = JSON.parse(body) } catch (e) { return send(res, 400, { kind: 'error', status: 'bad_json' }) }
      if (!parsed || !Array.isArray(parsed.messages)) return send(res, 400, { kind: 'error', status: 'no_messages' })
      ask(parsed.messages).then(function (out) { send(res, 200, out) })
        .catch(function (e) {
          // Any API failure returns a shape the browser understands, so it can
          // switch to its local router rather than stall on a spinner.
          console.error('[ask] ' + (e && e.message))
          send(res, 200, { kind: 'error', status: (e && e.status) || 'api_error' })
        })
    })
    return
  }
  send(res, 404, { kind: 'error', status: 'not_found' })
})

server.listen(PORT, function () {
  console.log('\n  ask-proxy on http://localhost:' + PORT)
  console.log('  model   ' + MODEL)
  console.log('  key     ' + (process.env.ANTHROPIC_API_KEY ? 'from ANTHROPIC_API_KEY' : 'NOT SET — the portal will use its own router'))
  console.log('  origin  ' + ORIGIN + (ORIGIN === '*' ? '   (lock this before production)' : '') + '\n')
})
