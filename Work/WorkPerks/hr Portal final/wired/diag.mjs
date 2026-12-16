import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5180'
const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, { url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(w) { w.fetch = (p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i); w.Response=Response; w.Headers=Headers } })
const w = dom.window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('x')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})

w.go('newperson')
w.newPersonSet('name','Root Cause'); w.newPersonSet('email','rc@acme.com'); w.newPersonSet('hrms','ACME-RC1')
w.newPersonCreate()
const made = w.eval('DB.employees[DB.employees.length-1]')

const inPage = w.eval('DB.employees.length')
const inLayer = (await (await w.fetch('/db/rest/v1/employee?select=id')).json()).length
const found = (await (await w.fetch('/db/rest/v1/employee?select=id,name&id=eq.' + made.id)).json())

console.log('\n  ROOT CAUSE\n')
console.log(`  the screen created:            ${made.name} (${made.id})`)
console.log(`  rows in the page's own store:  ${inPage}`)
console.log(`  rows in the data layer:        ${inLayer}`)
console.log(`  data layer knows that person:  ${found.length ? 'yes' : 'NO'}`)
console.log(`\n  So the person exists on screen but not in the layer that give_reward reads.`)
console.log(`  Every award to them fails with recipient_not_found.\n`)
