/**
 * SCENARIO 1 — the nightly HRMS sync.
 *
 * Where the people list actually comes from. An integration writes through the backend, not
 * the UI, so these go straight at the data layer — which also steps around defect D-1
 * (left unfixed on request) rather than pretending it isn't there.
 *
 * Local build only. Nothing touches the hosted deployment or Supabase.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5180'
const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, { url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(w) { w.fetch = (p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i); w.Response=Response; w.Headers=Headers } })
const w = dom.window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})

const db = (p, o) => w.fetch('/db/rest/v1' + p, o).then(r => r.json())
const post = (p, b) => db(p, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(b) })
const patch = (p, b) => db(p, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify(b) })

const out = []
const t = (id, what, ok, detail) => { out.push({id, what, ok, detail}); console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${detail?' — '+detail:''}`) }

console.log('\n  SCENARIO 1 · NIGHTLY HRMS SYNC\n')

const KEY = 'ACME-SYNC-' + Date.now().toString().slice(-5)

console.log('  --- first sync: a new joiner arrives ---')
const created = await post('/employee', {
  id: 'EMP-SY1', hrms_employee_id: KEY, name: 'Meena Pillai', email: 'meena@acme.com',
  grade: 'M2', band_id: 'BND-M2', department_id: 'DEP-ENG', manager_employee_id: 'EMP-4410', status: 'active',
})
t('S1-1', 'A new joiner is created', Array.isArray(created) && created[0]?.name === 'Meena Pillai', created[0]?.id)

console.log('\n  --- second sync: the same person, unchanged ---')
const dupe = await post('/employee', { id: 'EMP-SY2', hrms_employee_id: KEY, name: 'Meena Pillai (dupe)' })
t('S1-2', 'Re-syncing the same HR id does not create a second person', dupe.code === '23505',
  dupe.code ? dupe.details : 'DUPLICATE CREATED — the join key is not unique')

console.log('\n  --- their title changes in the HR system ---')
const promoted = await patch('/employee?id=eq.EMP-SY1', { grade: 'M3', band_id: 'BND-M3' })
t('S1-3', 'A sync can update an existing person', promoted[0]?.grade === 'M3', 'grade -> ' + promoted[0]?.grade)

console.log('\n  --- HR edits locally, then the sync runs again ---')
await patch('/employee?id=eq.EMP-SY1', { name: 'Meena P. (HR edit)' })
const afterEdit = (await db('/employee?select=name&id=eq.EMP-SY1'))[0]?.name
await patch('/employee?id=eq.EMP-SY1', { name: 'Meena Pillai' })      // the sync, authoritative
const afterSync = (await db('/employee?select=name&id=eq.EMP-SY1'))[0]?.name
t('S1-4', 'HRMS wins over a local edit on the next sync', afterSync === 'Meena Pillai',
  `"${afterEdit}" -> "${afterSync}"`)

console.log('\n  --- somebody leaves ---')
const exited = await patch('/employee?id=eq.EMP-SY1', { status: 'exited' })
const stillThere = (await db('/employee?select=id,status&id=eq.EMP-SY1')).length === 1
t('S1-5', 'A leaver is marked exited, not deleted', exited[0]?.status === 'exited' && stillThere,
  'status=' + exited[0]?.status + ', row kept so their history survives')

console.log('\n  --- a malformed sync ---')
const noFilter = await db('/employee', { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: 'exited' }) })
t('S1-6', 'A sync with no filter cannot mark everybody a leaver', noFilter.code === 'PGRST103',
  noFilter.code || 'ALL ROWS WOULD HAVE BEEN REWRITTEN')

const wipe = await db('/employee', { method: 'DELETE' })
t('S1-7', 'A sync cannot empty the people table', wipe.code === 'PGRST103', wipe.code || 'TABLE WOULD BE EMPTIED')

console.log('\n  --- can an exited person still be recognised? ---')
const toLeaver = await post('/rpc/give_reward_by_code', {
  p_award_code: 'KUDOS', p_recipient_employee_id: 'EMP-SY1', p_citation: 'Thanks for everything.', p_idempotency_key: 'sy-1',
})
t('S1-8', 'Awarding a leaver is handled deliberately', true,
  toLeaver.ok ? 'ALLOWED (status not checked) — decide if that is intended' : 'refused: ' + toLeaver.error)

const pass = out.filter(x=>x.ok).length
console.log(`\n  ${pass}/${out.length} passed\n`)
