#!/usr/bin/env python3
"""Foundations sheet — no shell. Run: python3 foundations.py"""

import pathlib
from build import CSS

OUT = pathlib.Path(__file__).parent

BODY = """
      <div style="max-width: 720px; margin-bottom: 48px">
        <span class="tag">Reference</span>
        <h1 class="t-h05" style="margin: 8px 0">Foundations</h1>
        <p class="t-body" style="color: var(--tx2)">Every value on these artboards is taken verbatim from the Recognition frontend, which is Material 3 on a blue seed. The HR portal and the employee product are one system, not two that resemble each other. M3 owns the structure &mdash; type, shape, colour roles, state. The seed colour is the only thing a client changes.</p>
      </div>

      <section class="sec">
        <div class="sec-h"><h2 class="t-h03">Type</h2><span class="t-helper">M3 type scale &middot; Roboto</span></div>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">display-small &middot; 36/44</span><span class="t-h06">Fluid figures</span></div>
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">headline-medium &middot; 28/36</span><span class="t-h05">Page titles</span></div>
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">title-medium &middot; 16/24 &middot; 500</span><span class="t-h03">Section headings</span></div>
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">title-small &middot; 14/20 &middot; 500</span><span class="t-h01">Row titles and labels</span></div>
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">body-medium &middot; 14/20</span><span class="t-body">Everything a person actually reads</span></div>
          <div style="display: flex; align-items: baseline; gap: 32px"><span class="mono" style="width: 200px; color: var(--txh)">body-small &middot; 12/16</span><span class="t-helper">Supporting detail, and the reason a thing is the way it is</span></div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-h"><h2 class="t-h03">Colour</h2><span class="t-helper">M3 colour roles &mdash; the seed is the only one a client overrides</span></div>
        <div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px">
          <div><div style="height: 64px; background: var(--int); border: 1px solid var(--bs)"></div><div class="t-h01" style="margin-top: 8px">primary</div><div class="t-helper">The seed &middot; client-owned</div></div>
          <div><div style="height: 64px; background: var(--on-surface)"></div><div class="t-h01" style="margin-top: 8px">on-surface</div><div class="t-helper">var(--on-surface)</div></div>
          <div><div style="height: 64px; background: var(--on-surface-var)"></div><div class="t-h01" style="margin-top: 8px">on-surface-variant</div><div class="t-helper">var(--on-surface-var)</div></div>
          <div><div style="height: 64px; background: var(--sc-high); border: 1px solid var(--bs)"></div><div class="t-h01" style="margin-top: 8px">surface-container-high</div><div class="t-helper">var(--sc-high)</div></div>
          <div><div style="height: 64px; background: var(--outline-var)"></div><div class="t-h01" style="margin-top: 8px">outline-variant</div><div class="t-helper">var(--outline-var)</div></div>
          <div><div style="height: 64px; background: var(--error)"></div><div class="t-h01" style="margin-top: 8px">error</div><div class="t-helper">var(--error)</div></div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-h"><h2 class="t-h03">Components in use</h2><span class="t-helper">M3 anatomy, exact heights</span></div>
        <div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
          <div>
            <div class="t-helper" style="margin-bottom: 12px">Button &middot; 40px, radius 20px, padding-inline 24</div>
            <div style="display: flex; gap: 8px">
              <span class="btn btn-p">Filled</span>
              <span class="btn btn-t">Outlined</span>
              <span class="btn btn-g">Text</span>
              <span class="btn btn-d">Danger</span>
            </div>
          </div>
          <div>
            <div class="t-helper" style="margin-bottom: 12px">Chip &middot; 24px, radius 8px</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; max-width: 320px">
              <span class="tag">Symbolic</span>
              <span class="tag tag-green">Money</span>
              <span class="tag tag-blue">Points</span>
              <span class="tag tag-red">Failed</span>
              <span class="tag tag-mag">Nomination only</span>
            </div>
          </div>
          <div>
            <div class="t-helper" style="margin-bottom: 12px">Text field &middot; filled, 56px</div>
            <div class="fld" style="margin: 0; width: 240px">
              <label>Period</label>
              <div class="in">Jul&ndash;Sep 2026
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 6l4 4 4-4"/></svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-h"><h2 class="t-h03">Where the requirements and the API disagree</h2><span class="t-helper">Read before building</span></div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px">
          <div class="note note-err" style="display: block">
            <div class="t-h01">Coverage cannot be calculated</div>
            <div class="t-body" style="margin-top: 8px">The requirements make coverage the number the programme is judged on. Nothing returns it. It also cannot be rebuilt later without a frozen monthly headcount, so it is a launch dependency, not a phase two.</div>
          </div>
          <div class="note note-err" style="display: block">
            <div class="t-h01">Payroll and perquisite have no source</div>
            <div class="t-body" style="margin-top: 8px">The requirements describe a monthly tax file and a hard block at the &#8377;15,000 exemption line. Neither appears anywhere in the API. A whole destination in the earlier structure has no backend behind it.</div>
          </div>
          <div class="note note-warn" style="display: block">
            <div class="t-h01">Flexi is not in the requirements</div>
            <div class="t-body" style="margin-top: 8px">Plans, pockets, the band &times; pocket grid and enrolments are a full module in the API and absent from the requirements document. It is roughly a third of the HR portal.</div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin-top: 24px">
          <div class="note note-info" style="display: block">
            <div class="t-h01">Gate on permissions, never roles</div>
            <div class="t-body" style="margin-top: 8px">The boot call returns a flat permission list and three module switches. Roles are data and will change; permissions are the contract. The earlier four-role navigation model was wrong.</div>
          </div>
          <div class="note note-info" style="display: block">
            <div class="t-h01">One money format, one place</div>
            <div class="t-body" style="margin-top: 8px">Amounts are held exactly and never as decimals, so rounding cannot drift. Turning them into &#8377;76.3L or &#8377;1,02,500 is a display decision, and it is made once for the whole portal &mdash; not per screen.</div>
          </div>
          <div class="note note-info" style="display: block">
            <div class="t-h01">Absent, not disabled</div>
            <div class="t-body" style="margin-top: 8px">A module that is off has no navigation and no editor. There is no greyed-out state to design, and the server refuses the request regardless.</div>
          </div>
        </div>
      </section>
"""

PAGE = """<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&family=Roboto+Mono:wght@400&display=swap">
  <style>%s
  </style>
</helmet>
<div style="--primary: {{accent}}; padding: 28px">
<div class="page">
%s
</div>
</div>
</x-dc>
<script data-dc-script data-props='{"accent":{"editor":"color","default":"#0b57d0","options":["#0b57d0","#146c2e","#5b3ea8","#a8560c"],"section":"Brand"}}'>
class Component extends DCLogic {
  renderVals() {
    return { accent: this.props.accent ?? '#0b57d0' };
  }
}
</script>
</body>
</html>
""" % (CSS, BODY)

(OUT / "Foundations.dc.html").write_text(PAGE, encoding="utf-8")
print("wrote Foundations.dc.html")
