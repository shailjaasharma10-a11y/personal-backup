/* ============================================================
   ask-proxy — the only process that holds the API key.

   Why this file exists at all: a browser cannot hold an API
   key. Anything in the HTML is readable by anyone who opens
   the page. So the key lives here, and the page talks to this.

   What this process deliberately does NOT have: the portal
   database. It never sees an employee, a salary, or a grade.
   It relays a question to Claude, gets back the name of a tool
   and its arguments, and hands that to the browser. The browser
   runs the tool against its own data and sends back a reduced
   shape — counts, no names. That shape is what Claude sees.

   The privacy boundary is therefore structural, not a promise:
   the model cannot leak a name because a name never reaches it.
   ============================================================ */

const http = require('http');
const Anthropic = require('@anthropic-ai/sdk').default || require('@anthropic-ai/sdk');

const PORT = Number(process.env.ASK_PORT || 5191);
const MODEL = process.env.ASK_MODEL || 'claude-opus-4-8';

/* Resolution order is the SDK's own: ANTHROPIC_API_KEY, then
   ANTHROPIC_AUTH_TOKEN, then an `ant auth login` profile. A bare
   constructor picks up whichever is present. */
const client = new Anthropic();

/* ── the tools ────────────────────────────────────────────────
   These mirror the nine tools the portal already implements.
   The model chooses one and fills in the arguments; it never
   sees what they return until the browser has reduced it.

   Descriptions say WHEN to call, not just what the tool does —
   that is what actually drives correct selection.             */

const TOOLS = [
 {
  name: 'count_people',
  description:
   'Count employees matching a state. Call this for any "who", "how many people", '
   + '"is anyone", or "list the people who" question. Narrow with city, band or dept '
   + 'when the question names a place, grade or team. Use filter "all" when the question '
   + 'just asks who is somewhere ("who is in Kochi") rather than who is in a particular state.',
  input_schema: {
   type: 'object',
   properties: {
    filter: {
     type: 'string',
     enum: ['all','notchosen','unallocated','allocated','optedout','behind','unused',
            'stranded','nograde','unrecognised','oldregime','newregime'],
     description:
      'all = everyone funded. notchosen = has not opened their allocation. '
      + 'unallocated = left part of their allowance unplaced. allocated = has placed it all. '
      + 'optedout = declined Flexi outright. behind = barely spending. unused = has spent nothing. '
      + 'stranded = funded for something that does not work where they live. '
      + 'nograde = no band mapped. unrecognised = no award this year. '
      + 'oldregime / newregime = which tax option they picked.'
    },
    city: { type: 'string', description: 'City code: PUN, BLR, MUM, DEL, HYD or KOC.' },
    band: { type: 'string', description: 'Band id, e.g. BND-M3. Omit unless a grade is named.' },
    dept: { type: 'string', description: 'Department id, e.g. DEP-ENG. Omit unless a team is named.' }
   },
   required: ['filter']
  }
 },
 {
  name: 'sum_money',
  description:
   'Add up money. Call this for "how much", "what is the total", "how much is left", '
   + '"what is at risk", or any rupee question. Narrow with city, band or dept when one is named.',
  input_schema: {
   type: 'object',
   properties: {
    measure: {
     type: 'string',
     enum: ['allocated','unallocated','used','available','inapp','card','claimed','budget'],
     description:
      'unallocated = placed nowhere, and therefore taxable in March. allocated = placed on a head. '
      + 'used = actually spent. available = sitting in wallets unspent. inapp = spent in the app. '
      + 'card = spent on the meal card. claimed = reimbursed. budget = recognition budget left.'
    },
    group_by: { type: 'string', enum: ['head','band','route'],
      description: 'Break the total down. Omit for a single figure.' },
    city: { type: 'string' }, band: { type: 'string' }, dept: { type: 'string' }
   },
   required: ['measure']
  }
 },
 {
  name: 'list_queue',
  description:
   'Show what is waiting on the HR user right now. Call this for "what needs me", '
   + '"what is pending", "what is in my inbox", "anything to approve", "are we ready for payroll".',
  input_schema: {
   type: 'object',
   properties: {
    kind: { type: 'string', enum: ['claims','payroll','signoff'],
      description: 'claims = bills awaiting a decision. payroll = what goes to this run. '
        + 'signoff = awards awaiting approval.' }
   },
   required: ['kind']
  }
 },
 {
  name: 'get_entity',
  description:
   'Look up one named thing and show its detail. Call this when the question names a specific '
   + 'person, benefit head, grade or team and asks about that one thing.',
  input_schema: {
   type: 'object',
   properties: {
    type: { type: 'string', enum: ['person','head','band','dept'] },
    value: { type: 'string',
      description: 'The name exactly as the user wrote it. It is resolved to a record '
        + 'inside the portal — you never see the record.' }
   },
   required: ['type','value']
  }
 },
 {
  name: 'compare',
  description:
   'Compare across a dimension. Call this for "which city", "by team", "how is recognition '
   + 'tracking", "month by month", or any question asking where something is highest or lowest.',
  input_schema: {
   type: 'object',
   properties: { dimension: { type: 'string', enum: ['city','dept','month'] } },
   required: ['dimension']
  }
 },
 {
  name: 'check',
  description:
   'Run a readiness or consistency check. Call this for "are we ready to publish", '
   + '"will this work", "is anything broken", "can everyone spend what they hold".',
  input_schema: {
   type: 'object',
   properties: {
    rule: { type: 'string', enum: ['publish','overhead','coverage'],
      description: 'publish = preflight before going live. overhead = claims above the head amount. '
        + 'coverage = money funded where it cannot be spent.' }
   },
   required: ['rule']
  }
 },
 {
  name: 'search_policy',
  description:
   'Search the policy documents HR uploaded. Call this for any question about rules, '
   + 'entitlements, caps, deadlines, proof or eligibility — "is X covered", "what is the cap", '
   + '"when are bills due", "can someone change their split". Prefer this over answering from '
   + 'your own knowledge: the client policy is the only authority here.',
  input_schema: {
   type: 'object',
   properties: { question: { type: 'string', description: "The user's question, verbatim." } },
   required: ['question']
  }
 },
 {
  name: 'search_all',
  description:
   'Last resort before giving up. Searches across people, heads, grades, teams, awards, '
   + 'budgets, claims, cities and the policy at once. Call this when no specific tool fits '
   + 'but the question still names something that might exist in the portal.',
  input_schema: {
   type: 'object',
   properties: { question: { type: 'string' } },
   required: ['question']
  }
 },
 {
  name: 'cannot_act',
  description:
   'Decline, in fixed wording. Call this the moment the user asks you to DO something rather '
   + 'than tell them something — approve, reject, publish, close the month, change a split, '
   + 'or calculate someone\'s tax. These are refusals by design, not gaps. Never attempt them.',
  input_schema: {
   type: 'object',
   properties: {
    reason: { type: 'string', enum: ['approve','publish','close','tax','change','unknown'] }
   },
   required: ['reason']
  }
 }
];

/* ── the system prompt ────────────────────────────────────────
   Kept byte-stable so the tools+system prefix caches. Anything
   that varies per question goes in the user turn, never here.  */

const SYSTEM =
`You are the assistant inside an HR rewards portal used by HR administrators in India.
The portal runs two things side by side: recognition (awards, budgets, nominations) and
Flexi Pay (a tax-efficient allowance split across benefit heads, spent via wallet,
meal card or reimbursement).

HOW YOU WORK
Every answer comes from a tool. You do not know anything about this company on your own,
and you must never state a number, a name or a policy detail that did not come back from
a tool call in this conversation. If a tool returns nothing, say so plainly.

WHAT YOU GET BACK
Tool results are deliberately thin: a count, a total, a shape. You will never receive
employee names, ids, salaries, grades or anyone's tax option — those stay inside the
portal and are shown to the HR user directly on screen. Do not ask for them, do not
guess them, and do not imply you can see them.

HOW TO ANSWER
One or two sentences. Lead with the answer. Attach the consequence when the tool gives
you one — money left unallocated becomes taxable in March, bills without proof by
31 January are lost, a lapsing budget has a date. Plain English, Indian rupees, no
jargon and no bullet points. Do not restate the question back.

WHAT YOU REFUSE
You never approve, reject, publish, close a month, change someone's allocation, or
calculate anyone's tax — even when asked directly, even on someone's behalf. Those move
money or create a record, so a person presses them. Call cannot_act and say what you can
do instead.`;

/* ── the loop ─────────────────────────────────────────────────
   One HTTP round trip per model turn. The browser drives: it
   posts the conversation so far, gets back either a tool to run
   or the finished sentence, and posts again with the result.
   Statelessness is the point — this process holds nothing.    */

async function turn(messages) {
 const r = await client.messages.create({
  model: MODEL,
  max_tokens: 1024,
  system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
  tools: TOOLS,
  /* Low effort: choosing among nine tools is not hard, and this
     sits behind a chat box where latency is the whole experience. */
  thinking: { type: 'adaptive' },
  output_config: { effort: 'low' },
  messages
 });

 /* Guard before reading content — a refusal has none. */
 if (r.stop_reason === 'refusal') {
  return { kind: 'refusal', category: r.stop_details ? r.stop_details.category : null };
 }

 const call = r.content.find(b => b.type === 'tool_use');
 if (call) {
  return { kind: 'tool', id: call.id, name: call.name, input: call.input,
           assistant: r.content };
 }
 const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
 return { kind: 'text', text, assistant: r.content, usage: r.usage };
}

/* ── server ─────────────────────────────────────────────────── */

const CORS = {
 'Access-Control-Allow-Origin': '*',
 'Access-Control-Allow-Headers': 'content-type',
 'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const server = http.createServer((req, res) => {
 if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

 if (req.url === '/health') {
  res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
  return res.end(JSON.stringify({ ok: true, model: MODEL }));
 }

 if (req.method !== 'POST' || req.url !== '/ask') {
  res.writeHead(404, CORS); return res.end('not found');
 }

 let body = '';
 req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
 req.on('end', async () => {
  try {
   const { messages } = JSON.parse(body);
   if (!Array.isArray(messages) || !messages.length) throw new Error('messages required');
   const out = await turn(messages);
   res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
   res.end(JSON.stringify(out));
  } catch (e) {
   /* Surface the status so the browser can tell "no key" from
      "rate limited" from "I sent something malformed". */
   const status = e && e.status ? e.status : 500;
   console.error('[ask]', status, e && e.message);
   res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
   res.end(JSON.stringify({ kind: 'error', status, message: String(e && e.message || e) }));
  }
 });
});

server.listen(PORT, () => {
 console.log(`ask-proxy on http://localhost:${PORT}  model=${MODEL}`);
 console.log(client.apiKey ? 'credential: found' : 'credential: none found — set ANTHROPIC_API_KEY');
});
