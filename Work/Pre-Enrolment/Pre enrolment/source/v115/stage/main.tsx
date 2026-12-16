// v115 · Stageshow demos for the four design decisions. Each plays one decision the way an employee meets it in
// the redesigned portal: the screen, the cursor, the one thing that changes. Strings and amounts are the design
// file's (premiums there are placeholders, as the case study says). Mounted into [data-ss] slots that _page.js
// writes into each decision tab; plays once when the tab is in view, with a Replay button.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Collapse, Popover, Roll, Stage, Toggle, Window, Bar, type Act } from '../../../.agents/skills/stageshow/kit'
import './demos.css'

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')
const wait = (a: Act<any>, ms: number) => a.wait(ms)

/* ---------------- D1 · the lock-in, confirmed on its own before Save and proceed ---------------- */
type S1 = { checked: boolean }
const i1: S1 = { checked: false }
async function s1(a: Act<S1>) {
  await wait(a, 900)
  await a.move({ at: 'lock', x: 0.5, y: 0.5 })
  await wait(a, 250)
  await a.click({ at: 'lock', x: 0.5, y: 0.5 })
  a.put({ checked: true })
  await wait(a, 900)
  await a.move({ at: 'save', x: 0.5, y: 0.55 })
  await a.click({ at: 'save', x: 0.5, y: 0.55 })
  await a.move({ at: 'save', x: 0.2, y: 1.8 })
  await wait(a, 2200)
}
function D1() {
  return (
    <Stage<S1> width={600} height={360} compact={{ below: 600, width: 358, height: 380 }} initial={i1} poster={{ checked: true }} script={s1} play="once" fill cursor={{ at: { x: 560, y: 330 }, ripple: true }} className="pd pd1">
      {(s) => (
        <Window url="Pre-Enrolment Portal · Confirm details" className="pd-win">
          <div className="pd-page">
            <div className="pd-fields">
              {['Employee ID', 'Date of Birth', 'Gender', 'Site Name'].map((l) => (
                <div key={l} className="pd-f"><span>{l}</span><i><Bar w={56} h={7} tone={3} /></i></div>
              ))}
            </div>
            <div className="pd-card pd-disc">
              <b>Disclaimer</b>
              <Bar w={330} h={6} tone={2} />
              <Bar w={250} h={6} tone={2} />
            </div>
            <div className="pd-lock" data-target="lock" data-cursor="pointer" data-on={s.checked || undefined}>
              <span className="pd-box">{s.checked && <svg viewBox="0 0 16 16"><path d="M3.5 8.4 6.6 11.3 12.5 5" /></svg>}</span>
              <span>Yes, I confirm that I have read and understood the parents lock in period condition.</span>
            </div>
            <div className="pd-foot">
              <span className="pd-btn" data-target="save" data-cursor="pointer">Save and proceed</span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ---------------- D2 · cover and premium in one panel, the total follows ---------------- */
type S2 = { topup: boolean; v: number; set: boolean }
const i2: S2 = { topup: false, v: 0, set: false }
const STOPS = [0, 2, 3, 4, 5]
async function s2(a: Act<S2>) {
  await wait(a, 900)
  await a.move({ at: 'opt', x: 0.5, y: 0.5 })
  await a.click({ at: 'opt', x: 0.5, y: 0.5 })
  a.put({ topup: true })
  await wait(a, 900)
  await a.move({ at: 'knob', x: 0.5, y: 0.5 })
  await wait(a, 200)
  const r = a.rect('track')
  const to = { x: r.x + r.width * 0.5, y: r.y + r.height / 2 }
  await a.drag(to, (at) => {
    const t = Math.max(0, Math.min(1, (at.x - r.x) / r.width))
    const v = STOPS[Math.round(t * (STOPS.length - 1))]
    a.put({ v })
  }, { duration: 1100 })
  a.put({ v: 3, set: true })
  await a.move({ at: 'track', x: 0.5, y: 2.6 }, { duration: 500 })
  await wait(a, 2600)
}
function D2() {
  return (
    <Stage<S2> width={600} height={380} compact={{ below: 600, width: 358, height: 470 }} initial={i2} poster={{ topup: true, v: 3, set: true }} script={s2} play="once" fill cursor={{ at: { x: 560, y: 350 }, ripple: true }} className="pd pd2">
      {(s) => {
        const top = s.topup ? s.v * 100000 : 0, prem = s.set ? 4500 : 0
        const t = STOPS.indexOf(s.v) / (STOPS.length - 1)
        return (
          <Window url="Pre-Enrolment Portal · Base policy" className="pd-win">
            <div className="pd-page">
              <div className="pd-card pd-slate">
                <div className="pd-line"><span>Sum Insured</span><span className="pd-select">₹5,00,000</span></div>
                <div className="pd-line pd-line--rule"><b>Do you want to opt top up?</b><span data-target="opt" data-cursor="pointer"><Toggle on={s.topup} className="pd-toggle" /></span></div>
                <Collapse open={s.topup}>
                  <div className="pd-topup">
                    <div className="pd-slider">
                      <b>Increase your cover</b>
                      <div className="pd-track" data-target="track">
                        <i className="pd-fill" style={{ transform: `scaleX(${t})` }} />
                        {STOPS.map((x, k) => <i key={x} className="pd-tick" style={{ left: `${(k / (STOPS.length - 1)) * 100}%` }} />)}
                        <span className="pd-knob" data-target="knob" data-cursor="pointer" style={{ left: `${t * 100}%` }} />
                      </div>
                      <div className="pd-stops">{STOPS.map((x) => <span key={x}>{x ? `${x} Lac` : 'Nil'}</span>)}</div>
                    </div>
                    <div className="pd-kv">
                      <div><span>Coverage</span><b><Roll>{rupees(top)}</Roll></b></div>
                      <div><span>Premium</span><b><Roll delay={150}>{rupees(prem)}</Roll></b></div>
                    </div>
                  </div>
                </Collapse>
              </div>
              <div className="pd-card pd-sum">
                <div><span>Base Coverage</span><b>₹5,00,000</b></div>
                <em>+</em>
                <div><span>Top Up Coverage</span><b><Roll>{rupees(top)}</Roll></b></div>
                <em>=</em>
                <div className="pd-total"><span>Total Coverage</span><b><Roll delay={250}>{rupees(500000 + top)}</Roll></b></div>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}

/* ---------------- D3 · one dependants list: covered relations only, counted against the limit ---------------- */
type S3 = { menu: boolean; hi: number; rel: string; saved: boolean }
const i3: S3 = { menu: false, hi: -1, rel: '', saved: false }
const RELS = ['Child 1', 'Child 2', 'Father', 'Mother']
async function s3(a: Act<S3>) {
  await wait(a, 900)
  await a.move({ at: 'rel', x: 0.5, y: 0.5 })
  await a.click({ at: 'rel', x: 0.5, y: 0.5 })
  a.put({ menu: true })
  await wait(a, 500)
  await a.move({ at: 'o0', x: 0.4, y: 0.5 })
  a.put({ hi: 0 })
  await wait(a, 350)
  await a.click({ at: 'o0', x: 0.4, y: 0.5 })
  a.put({ rel: 'Child 1' })
  await wait(a, 80)
  a.put({ menu: false, hi: -1 })
  await wait(a, 700)
  await a.move({ at: 'savem', x: 0.5, y: 0.55 })
  await a.click({ at: 'savem', x: 0.5, y: 0.55 })
  a.put({ saved: true })
  await a.move({ at: 'savem', x: 0.3, y: 2 })
  await wait(a, 2400)
}
function D3() {
  return (
    <Stage<S3> width={600} height={380} compact={{ below: 600, width: 358, height: 420 }} initial={i3} poster={{ ...i3, rel: 'Child 1', saved: true }} script={s3} play="once" fill cursor={{ at: { x: 560, y: 350 }, ripple: true }} className="pd pd3">
      {(s) => (
        <Window url="Pre-Enrolment Portal · Dependants" className="pd-win">
          <div className="pd-page">
            <div className="pd-card pd-slate">
              <div className="pd-line"><b className="pd-h">Add Dependants</b><span className="pd-count" data-up={s.saved || undefined}>Members:{'\u00a0'}<Roll delay={150}>{s.saved ? '2' : '1'}</Roll> of 3 added</span></div>
              <div className="pd-member">
                <div className="pd-mh">Member 2</div>
                <div className="pd-mrow">
                  <div className="pd-f pd-f--w">
                    <span>Relation</span>
                    <span className="pd-select pd-select--in" data-target="rel" data-cursor="pointer" data-open={s.menu || undefined}>{s.rel || <em>Select relation</em>}</span>
                    <Popover show={s.menu} className="pd-menu">
                      {RELS.map((r, k) => <span key={r} className="pd-opt" data-target={`o${k}`} data-cursor="pointer" data-hi={s.hi === k || undefined}>{r}</span>)}
                    </Popover>
                  </div>
                  <div className="pd-f"><span>First Name</span><i><Bar w={60} h={7} tone={3} /></i></div>
                  <div className="pd-f"><span>Gender</span><i><Bar w={44} h={7} tone={3} /></i></div>
                </div>
                <div className="pd-mfoot"><span className="pd-ghost" data-target="savem" data-cursor="pointer">Save Member</span></div>
              </div>
              <span className="pd-add">+ Add Another Member</span>
            </div>
            <p className="pd-note">Only the relations this policy covers are offered.</p>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ---------------- D4 · one flow that adapts: flex unlocks with a top-up ---------------- */
type S4 = { topup: boolean; room: boolean }
const i4: S4 = { topup: false, room: false }
async function s4(a: Act<S4>) {
  await wait(a, 1000)
  await a.move({ at: 'room', x: 0.5, y: 0.5 })
  await wait(a, 600)
  await a.move({ at: 'opt4', x: 0.5, y: 0.5 })
  await a.click({ at: 'opt4', x: 0.5, y: 0.5 })
  a.put({ topup: true })
  await wait(a, 1000)
  await a.move({ at: 'room', x: 0.5, y: 0.5 })
  await a.click({ at: 'room', x: 0.5, y: 0.5 })
  a.put({ room: true })
  await a.move({ at: 'room', x: -0.6, y: 2.4 })
  await wait(a, 2600)
}
function D4() {
  return (
    <Stage<S4> width={600} height={330} compact={{ below: 600, width: 358, height: 420 }} initial={i4} poster={{ topup: true, room: true }} script={s4} play="once" fill cursor={{ at: { x: 560, y: 300 }, ripple: true }} className="pd pd4">
      {(s) => (
        <Window url="Pre-Enrolment Portal · Optional & flex" className="pd-win">
          <div className="pd-page">
            <div className="pd-card pd-slate pd-mini">
              <div className="pd-line"><b>Do you want to opt top up?</b><span data-target="opt4" data-cursor="pointer"><Toggle on={s.topup} className="pd-toggle" /></span></div>
            </div>
            <div className="pd-card pd-flex" data-locked={!s.topup || undefined}>
              <b className="pd-h">Integrated Flex Options</b>
              <Collapse open={!s.topup}><span className="pd-flexnote">Add top up to unlock flex</span></Collapse>
              <div className="pd-opt-row"><span>I wish to opt Double the Room Rent Limit <b>@ ₹2,613</b></span><span data-target="room" data-cursor={s.topup ? 'pointer' : undefined}><Toggle on={s.room} className="pd-toggle" /></span></div>
              <div className="pd-opt-row"><span>I wish to opt Hospi-Cash <b>@ ₹2,613</b></span><Toggle on={false} className="pd-toggle" /></div>
              <div className="pd-opt-row"><span>I wish to opt Family Care <b>@ ₹2,613</b></span><Toggle on={false} className="pd-toggle" /></div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ---------------- mount: each slot gets its demo and a Replay button ---------------- */
const DEMOS: Record<string, () => JSX.Element> = { d1: D1, d2: D2, d3: D3, d4: D4 }
const CAP: Record<string, string> = { d1: 'The interaction, from the design file', d2: 'The interaction, from the design file · premiums are placeholders', d3: 'The interaction, from the design file', d4: 'The interaction, from the design file · premiums are placeholders' }
function Slot({ name }: { name: string }) {
  const [run, setRun] = useState(0)
  const Demo = DEMOS[name]
  return (
    <>
      <div className="pd-host"><Demo key={run} /></div>
      <p className="pd-cap"><span>{CAP[name]}</span><button type="button" className="pd-replay" onClick={() => setRun((n) => n + 1)}>Replay</button></p>
    </>
  )
}
function mount() {
  document.querySelectorAll<HTMLElement>('[data-ss]').forEach((el) => {
    if (el.dataset.ssOn || !DEMOS[el.dataset.ss!]) return
    el.dataset.ssOn = '1'
    createRoot(el).render(<Slot name={el.dataset.ss!} />)
  })
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
else mount()
;(window as any).__ssMount = mount
