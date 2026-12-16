/** Tests the deployed build as a pure static site — no proxy, no server, no credentials. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'https://temporary-agile-mesa-i30c2zm.vercel.app'

async function open() {
  const html = await (await fetch(ORIGIN + '/')).text()
  const dom = new JSDOM(html, {
    url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) {
      // jsdom has no fetch/Response/localStorage-per-origin quirks; give it real ones.
      w.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + '/' + String(p).replace(/^\//, ''), i)
      w.Response = Response
      w.Headers = Headers
    },
  })
  const w = dom.window
  await new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('did not settle')), 25000)
    const tick = () => w.LIVE_BACKEND?.ready
      ? w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1500)).catch(no)
      : setTimeout(tick, 200)
    tick()
  })
  return w
}

let pass = 0, fail = 0
const check = (l, ok, d) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${l}${d ? '  — ' + d : ''}`); ok ? pass++ : fail++ }

console.log('\n  === deployed build, static only ===')
const w = await open()
const main = () => (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
check('portal renders', main().length > 50, main().slice(0, 56))
check('data bundle loaded', w.PORTAL_DATA && !!w.LIVE_BACKEND)

const ctx = await (await w.fetch('/db/rest/v1/rpc/me_context')).json()
check('me_context answered locally', !!ctx.employee, ctx.employee?.name + ' · ' + ctx.roles[0])
const g = await (await w.fetch('/db/rest/v1/rpc/my_grantable')).json()
check('grantable awards', g.length > 0, g.map(x => x.award_code).join(', '))

console.log('\n  === every screen ===')
const screens = w.eval('Object.keys(PAGES)')
let broke = []
for (const k of screens) { try { w.go(k); if (main().length < 20) broke.push(k) } catch (e) { broke.push(k) } }
check(`${screens.length - broke.length}/${screens.length} screens render`, broke.length === 0, broke.join(', ') || 'none broken')

console.log('\n  === writes persist in the browser ===')
const before = (await (await w.fetch('/db/rest/v1/employee?select=id')).json()).length
const made = await (await w.fetch('/db/rest/v1/employee', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: 'EMP-D1', hrms_employee_id: 'ACME-D1', name: 'Deploy Test', status: 'active' }),
})).json()
check('a person can be added', Array.isArray(made) && made[0]?.name === 'Deploy Test')
const after = (await (await w.fetch('/db/rest/v1/employee?select=id')).json()).length
check('it persisted', after === before + 1, `${before} -> ${after}`)
const dup = await (await w.fetch('/db/rest/v1/employee', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: 'EMP-D1', name: 'Clash' }),
})).json()
check('duplicate key refused', dup.code === '23505')
const unf = await (await w.fetch('/db/rest/v1/employee', { method: 'DELETE' })).json()
check('unfiltered DELETE refused', unf.code === 'PGRST103')

console.log('\n  === giving an award ===')
const grant = await (await w.fetch('/db/rest/v1/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'KUDOS', p_recipient_employee_id: 'EMP-4410', p_citation: 'Thanks.', p_idempotency_key: 'dk1' }),
})).json()
check('symbolic award issued', grant.ok && grant.status === 'issued', 'amount: ' + grant.amount + ' (no budget touched)')
const replay = await (await w.fetch('/db/rest/v1/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'KUDOS', p_recipient_employee_id: 'EMP-4410', p_citation: 'Thanks.', p_idempotency_key: 'dk1' }),
})).json()
check('replay returns the original', replay.replayed === true)

console.log('\n  === no credentials shipped ===')
// Look for actual secrets, not the words. The files discuss why no key ships, and that
// prose is worth keeping — a scan that flags its own safety comment is a bad scan.
const SECRET = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/      // a JWT
const HOST = /[a-z]{15,}\.supabase\.co/                                             // a project host
for (const f of ['/index.html', '/live-adapter.js', '/data-layer.js', '/data/bundle.json']) {
  const t = await (await fetch(ORIGIN + f)).text()
  check(`${f} carries no key`, !SECRET.test(t))
  check(`${f} carries no database host`, !HOST.test(t))
}

console.log(`\n  ${pass} passed, ${fail} failed\n`)
process.exit(fail ? 1 : 0)
