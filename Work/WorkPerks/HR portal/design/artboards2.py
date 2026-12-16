#!/usr/bin/env python3
"""Bodies for Budgets, Flexi, People, Reports, Setup. Run: python3 artboards2.py"""

from build import write, page_head

# ---------------------------------------------------------------- Budgets

BUDGETS = (
    page_head(
        "Budgets",
        "Separate pots, not one pool. Each belongs to a team for a set period and is capped "
        "in money, in number of awards, or in both &mdash; never in neither.",
    )
    + """
      <section class="sec">
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; background: var(--bs); border: 1px solid var(--bs)">
          <div class="tile metric" style="min-height: 140px">
            <div><div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Capped</div><div class="t-h06">&#8377;16.0L</div></div>
            <div class="t-helper">Across 5 pots this quarter</div>
          </div>
          <div class="tile metric" style="min-height: 140px">
            <div><div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Spent</div><div class="t-h06">&#8377;2.7L</div></div>
            <div class="t-helper">Committed and issued awards, counted as they happen</div>
          </div>
          <div class="tile metric" style="min-height: 140px">
            <div><div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Remaining</div><div class="t-h06">&#8377;13.3L</div></div>
            <div class="t-helper">Blank on a pot that has no money cap at all</div>
          </div>
          <div class="tile metric" style="min-height: 140px">
            <div><div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Awards used</div><div class="t-h06">41</div></div>
            <div class="t-helper">Counted separately from the money</div>
          </div>
        </div>
      </section>

      <div class="card">
        <div class="dt tb">
          <span class="t-h01" style="flex: 1">Pots &mdash; Jul&ndash;Sep 2026</span>
          <span class="btn btn-p btn-sm" style="padding: 0 16px; gap: 8px">Create pot</span>
        </div>
        <table class="dt" style="border: none">
          <thead>
            <tr><th>Pot</th><th style="width: 150px">Scope</th><th style="width: 130px">Owner</th><th style="width: 250px">Money cap</th><th style="width: 160px">Count cap</th><th style="width: 110px">Refreshes</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><div class="t-h01">Engineering &mdash; Q3</div></td>
              <td><span class="tag">Department</span><div class="t-helper" style="margin-top: 6px">Engineering</div></td>
              <td>Priya Nambiar</td>
              <td>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span>&#8377;1,02,500 of &#8377;6,00,000</span><span class="t-h01">17.1%</span></div>
                <div class="bar"><i style="width: 17%"></i></div>
              </td>
              <td class="t-helper" style="color: var(--txh)">Uncapped by count</td>
              <td>Every quarter</td>
            </tr>
            <tr>
              <td><div class="t-h01">Sales &mdash; West Q3</div></td>
              <td><span class="tag">Department</span><div class="t-helper" style="margin-top: 6px">Sales &mdash; West</div></td>
              <td>Vikram Sethi</td>
              <td>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span>&#8377;1,41,000 of &#8377;4,00,000</span><span class="t-h01">35.3%</span></div>
                <div class="bar"><i style="width: 35%"></i></div>
              </td>
              <td>18 of 40 used</td>
              <td>Every quarter</td>
            </tr>
            <tr>
              <td><div class="t-h01">Manager discretionary</div></td>
              <td><span class="tag">One manager</span><div class="t-helper" style="margin-top: 6px">Priya Nambiar&#39;s reports</div></td>
              <td>Priya Nambiar</td>
              <td class="t-helper" style="color: var(--txh)">Uncapped by money</td>
              <td>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span>4 of 4 used</span><span class="t-h01">100%</span></div>
                <div class="bar"><i style="width: 100%; background: var(--err)"></i></div>
              </td>
              <td>Every quarter</td>
            </tr>
            <tr>
              <td><div class="t-h01">Long service FY27</div></td>
              <td><span class="tag">Whole company</span><div class="t-helper" style="margin-top: 6px">Everyone</div></td>
              <td>Anita Rao</td>
              <td>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span>&#8377;25,000 of &#8377;6,00,000</span><span class="t-h01">4.2%</span></div>
                <div class="bar"><i style="width: 4%"></i></div>
              </td>
              <td class="t-helper" style="color: var(--txh)">Uncapped by count</td>
              <td>Every year</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 32px; max-width: 1040px">
        <div class="note note-err">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--error)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="var(--error-container)" stroke-width="1.5"/></svg>
          <div>
            <div class="t-h01">Manager discretionary is exhausted &mdash; by count, not by money</div>
            <div class="t-body" style="margin-top: 4px">It still has &#8377;1.5L in it and can fund nothing. A pot with both caps stops at whichever runs out first, and the count cap is the one nobody thinks to watch.</div>
          </div>
        </div>
        <div class="note note-info">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--primary)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M9.3 8.5h1.4V15H9.3zM9.3 5h1.4v1.6H9.3z" fill="var(--primary-container)"/></svg>
          <div>
            <div class="t-h01">A blank cap means no limit, never zero</div>
            <div class="t-body" style="margin-top: 4px">A pot capped only by count shows nothing under Money cap, and one capped only by money shows nothing under Count cap. Blank is the absence of a limit, not a limit of zero &mdash; the two look alike and behave as opposites.</div>
          </div>
        </div>
      </div>"""
)

# ---------------------------------------------------------------- Flexi

FLEXI = (
    page_head(
        "Flexi",
        "A plan holds pockets, and the grid below sets what each band gets in each one. "
        "Publishing funds every eligible employee at once &mdash; it cannot be quietly undone.",
    )
    + """
      <div style="display: flex; align-items: center; gap: 16px; padding: 16px; background: var(--layer); border: 1px solid var(--bs); margin-bottom: 32px">
        <div style="flex: 1">
          <div class="t-h02">FY27 Flexi Benefits</div>
          <div class="t-helper" style="margin-top: 4px">1 April 2026 to 31 March 2027 &middot; anything unspent at the end lapses &mdash; it does not carry over</div>
        </div>
        <span class="tag tag-green">Published</span>
        <span class="t-helper">1,284 wallets funded on publish</span>
      </div>

      <section class="sec">
        <div class="sec-h">
          <h2 class="t-h03">Allocation grid</h2>
          <span class="t-helper">What each band gets, in each pocket, per year</span>
        </div>
        <table class="dt" style="border: 1px solid var(--bs)">
          <thead>
            <tr>
              <th style="width: 150px">Band</th>
              <th>Gym &amp; fitness<div class="t-helper" style="font-weight: 400; color: var(--tx2); margin-top: 4px">Strict</div></th>
              <th>Learning<div class="t-helper" style="font-weight: 400; color: var(--tx2); margin-top: 4px">Preferred</div></th>
              <th>Fuel &amp; travel<div class="t-helper" style="font-weight: 400; color: var(--tx2); margin-top: 4px">Strict</div></th>
              <th>Meals<div class="t-helper" style="font-weight: 400; color: var(--tx2); margin-top: 4px">Preferred</div></th>
              <th style="width: 150px; background: var(--sc-high)">Band total</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><span class="t-h01">M1</span></td><td>&#8377;6,000</td><td>&#8377;12,000</td><td>&#8377;18,000</td><td>&#8377;24,000</td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;60,000</span></td></tr>
            <tr><td><span class="t-h01">M2</span></td><td>&#8377;9,000</td><td>&#8377;18,000</td><td>&#8377;24,000</td><td>&#8377;24,000</td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;75,000</span></td></tr>
            <tr><td><span class="t-h01">M3</span></td><td>&#8377;12,000</td><td>&#8377;24,000</td><td>&#8377;36,000</td><td>&#8377;28,000</td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;1,00,000</span></td></tr>
            <tr><td><span class="t-h01">M4</span></td><td>&#8377;15,000</td><td>&#8377;36,000</td><td>&#8377;48,000</td><td>&#8377;30,000</td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;1,29,000</span></td></tr>
            <tr>
              <td style="background: var(--sc-high)"><span class="t-h01">Plan total</span></td>
              <td colspan="4" style="background: var(--outline-var)" class="t-helper">A budgeting sanity figure, not a spend cap. Nothing is enforced against it.</td>
              <td style="background: var(--sc-high)"><span class="t-h01">&#8377;76,32,000</span></td>
            </tr>
          </tbody>
        </table>
      </section>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px">
        <div>
          <h2 class="t-h03" style="margin-bottom: 4px">Enrolments</h2>
          <p class="t-helper" style="margin-bottom: 16px">Where each person has got to</p>
          <table class="dt" style="border: 1px solid var(--bs)">
            <thead><tr><th>Employee</th><th style="width: 110px">Band</th><th style="width: 140px">Elected</th><th style="width: 120px">State</th></tr></thead>
            <tbody>
              <tr><td class="t-h01">Rahul Menon</td><td>M3</td><td>&#8377;1,00,000</td><td><span class="tag">Locked in</span></td></tr>
              <tr><td class="t-h01">Sneha Kulkarni</td><td>M2</td><td>&#8377;61,000</td><td><span class="tag tag-blue">Still choosing</span></td></tr>
              <tr><td class="t-h01">Imran Qureshi</td><td>M1</td><td class="t-helper" style="color: var(--txh)">Nothing elected</td><td><span class="tag tag-red">Not started</span></td></tr>
            </tbody>
          </table>
        </div>
        <div>
          <h2 class="t-h03" style="margin-bottom: 4px">Pockets</h2>
          <p class="t-helper" style="margin-bottom: 16px">Each maps to a spend category</p>
          <div style="display: flex; flex-direction: column; gap: 1px; background: var(--bs); border: 1px solid var(--bs)">
            <div style="background: var(--layer); padding: 12px 16px; display: flex; align-items: center; gap: 12px">
              <div style="flex: 1"><div class="t-h01">Gym &amp; fitness</div><div class="t-helper" style="color: var(--txh); margin-top: 4px">Gyms, studios and fitness subscriptions</div></div>
              <span class="tag">Strict</span>
            </div>
            <div style="background: var(--layer); padding: 12px 16px; display: flex; align-items: center; gap: 12px">
              <div style="flex: 1"><div class="t-h01">Learning</div><div class="t-helper" style="color: var(--txh); margin-top: 4px">Courses, certifications and books</div></div>
              <span class="tag tag-blue">Preferred</span>
            </div>
            <div style="background: var(--layer); padding: 12px 16px; display: flex; align-items: center; gap: 12px">
              <div style="flex: 1"><div class="t-h01">Fuel &amp; travel</div><div class="t-helper" style="color: var(--txh); margin-top: 4px">Fuel, cabs and public transport</div></div>
              <span class="tag">Strict</span>
            </div>
          </div>
          <div class="note note-warn" style="margin-top: 24px">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--warn)" style="flex-shrink: 0"><path d="M10 2 1 17.5h18Z"/><path d="M9.3 7.5h1.4v5.2H9.3zM9.3 13.6h1.4V15H9.3z" fill="var(--on-surface)"/></svg>
            <div>
              <div class="t-h01">Strict and preferred pockets behave differently at the till</div>
              <div class="t-body" style="margin-top: 4px">A strict pocket spends only in its own category. A preferred pocket overflows into unallocated balance once it is empty — so the same rupee behaves differently depending on which pocket it sat in.</div>
            </div>
          </div>
        </div>
      </div>"""
)

# ---------------------------------------------------------------- People

PEOPLE = (
    page_head(
        "People",
        "The roster comes from your HRMS and is matched on employee ID. People who leave are "
        "marked as exited, never deleted &mdash; their award history has to outlast them.",
    )
    + """
      <div class="note note-warn" style="margin-bottom: 32px; max-width: 900px">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--warn)" style="flex-shrink: 0"><path d="M10 2 1 17.5h18Z"/><path d="M9.3 7.5h1.4v5.2H9.3zM9.3 13.6h1.4V15H9.3z" fill="var(--on-surface)"/></svg>
        <div style="flex: 1">
          <div class="t-h01">Your last roster import completed with 12 rows rejected</div>
          <div class="t-body" style="margin-top: 4px">852 rows in the batch &middot; 840 processed &middot; 118 created &middot; 722 updated. Rejected rows changed nothing.</div>
          <div style="display: flex; gap: 24px; margin-top: 12px">
            <span class="t-helper">Row 41 &mdash; unknown department &#39;ENGG&#39;</span>
            <span class="t-helper">Row 208 &mdash; duplicate email</span>
            <span class="t-helper">Row 533 &mdash; missing employee ID</span>
          </div>
        </div>
        <span class="btn btn-g btn-sm" style="align-self: flex-start">All 12</span>
      </div>

      <div class="card">
        <div class="dt tb">
          <span class="t-h01" style="flex: 1">1,284 employees</span>
          <span class="tag" style="margin-right: 16px">Currently employed</span>
          <span class="btn btn-g btn-sm">Import CSV</span>
        </div>
        <table class="dt" style="border: none">
          <thead>
            <tr><th>Employee</th><th style="width: 140px">HRMS id</th><th style="width: 210px">Grade, and the band it maps to</th><th style="width: 150px">Department</th><th style="width: 160px">Manager</th><th style="width: 120px">Status</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><div class="t-h01">Rahul Menon</div><div class="t-helper" style="margin-top: 4px">rahul@acme.com</div></td>
              <td class="mono">ACME-44192</td>
              <td><span class="mono">M3</span> <span style="color: var(--txh)">&rarr;</span> <span class="tag tag-green">M3 &middot; Manager</span></td>
              <td>Engineering</td>
              <td>Priya Nambiar</td>
              <td><span class="tag tag-green">Active</span></td>
            </tr>
            <tr>
              <td><div class="t-h01">Sneha Kulkarni</div><div class="t-helper" style="margin-top: 4px">sneha@acme.com</div></td>
              <td class="mono">ACME-40881</td>
              <td><span class="mono">Band 4B</span> <span style="color: var(--txh)">&rarr;</span> <span class="tag tag-red">No match</span></td>
              <td>Sales &mdash; West</td>
              <td>Vikram Sethi</td>
              <td><span class="tag tag-green">Active</span></td>
            </tr>
            <tr>
              <td><div class="t-h01">Imran Qureshi</div><div class="t-helper" style="margin-top: 4px">imran@acme.com</div></td>
              <td class="mono">ACME-51002</td>
              <td><span class="mono">M1</span> <span style="color: var(--txh)">&rarr;</span> <span class="tag tag-green">M1 &middot; Associate</span></td>
              <td>Engineering</td>
              <td class="t-helper" style="color: var(--err)">None &mdash; breaks approval chains</td>
              <td><span class="tag tag-green">Active</span></td>
            </tr>
            <tr>
              <td><div class="t-h01">Joseph Mathew</div><div class="t-helper" style="margin-top: 4px">joseph@acme.com</div></td>
              <td class="mono">ACME-38114</td>
              <td><span class="mono">M2</span> <span style="color: var(--txh)">&rarr;</span> <span class="tag tag-green">M2 &middot; Senior associate</span></td>
              <td>Engineering</td>
              <td>Priya Nambiar</td>
              <td><span class="tag">Left</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 32px; max-width: 1040px">
        <div class="note note-err">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--error)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="var(--error-container)" stroke-width="1.5"/></svg>
          <div>
            <div class="t-h01">An unresolved band is silent everywhere else</div>
            <div class="t-body" style="margin-top: 4px">&#39;Band 4B&#39; matches nothing on your ladder, so Sneha sits on no rung at all. She gets no Flexi allocation and cannot be given any award that names a band &mdash; and this row is the only place in the portal that says why.</div>
          </div>
        </div>
        <div class="note note-info">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--primary)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M9.3 8.5h1.4V15H9.3zM9.3 5h1.4v1.6H9.3z" fill="var(--primary-container)"/></svg>
          <div>
            <div class="t-h01">Both the grade and the band are shown on purpose</div>
            <div class="t-body" style="margin-top: 4px">The left side is exactly what your HRMS sent. The right side is the rung it landed on. Showing both is what turns a mapping failure into something you can fix, rather than a person who quietly gets nothing.</div>
          </div>
        </div>
      </div>"""
)

# ---------------------------------------------------------------- Reports

REPORTS = (
    page_head(
        "Reports",
        "Two summaries you can read on screen, and a download for anything bigger. "
        "Every figure below is for the period you pick, and is exact to the rupee.",
    )
    + """
      <section class="sec">
        <div class="sec-h">
          <h2 class="t-h03">Awards given</h2>
          <span class="t-helper">Jul&ndash;Sep 2026</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px">
          <div>
            <p class="t-h01" style="margin-bottom: 12px">By award type</p>
            <table class="dt" style="border: 1px solid var(--bs)">
              <thead><tr><th>Award type</th><th style="width: 100px">Given</th><th style="width: 140px">Money</th><th style="width: 110px">Points</th></tr></thead>
              <tbody>
                <tr><td class="t-h01">Spot award</td><td class="num">41</td><td class="num">&#8377;1,02,500</td><td class="num">&mdash;</td></tr>
                <tr><td class="t-h01">Kudos</td><td class="num">18</td><td class="num" style="color: var(--txh)">&mdash;</td><td class="num">4,500</td></tr>
                <tr><td class="t-h01">Living the values</td><td class="num">9</td><td class="num" style="color: var(--txh)">&mdash;</td><td class="num">&mdash;</td></tr>
                <tr><td class="t-h01">Employee of the month</td><td class="num">1</td><td class="num">&#8377;10,000</td><td class="num">&mdash;</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <p class="t-h01" style="margin-bottom: 12px">Budget utilisation</p>
            <div style="display: flex; flex-direction: column; gap: 16px">
              <div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span class="t-body">Engineering</span><span class="t-h01">17.1%</span></div>
                <div class="bar"><i style="width: 17%"></i></div>
              </div>
              <div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span class="t-body">Sales &mdash; West</span><span class="t-h01">35.3%</span></div>
                <div class="bar"><i style="width: 35%"></i></div>
              </div>
              <div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span class="t-body">Manager discretionary</span><span class="t-h01">100%</span></div>
                <div class="bar"><i style="width: 100%; background: var(--err)"></i></div>
              </div>
              <div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px"><span class="t-body">Company-wide</span><span class="t-h01">4.2%</span></div>
                <div class="bar"><i style="width: 4%"></i></div>
              </div>
            </div>
            <p class="t-helper" style="margin-top: 16px">Manager discretionary is fully committed &mdash; the next award against it will be refused.<br>3 more awards are still waiting in the queue and are not counted above.</p>
          </div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-h">
          <h2 class="t-h03">Flexi wallets</h2>
          <span class="t-helper">Plan year to 31 March 2027 &middot; by department</span>
        </div>
        <table class="dt" style="border: 1px solid var(--bs); max-width: 900px">
          <thead><tr><th>Department</th><th style="width: 150px">Allocated</th><th style="width: 150px">Spent</th><th style="width: 150px">Lapsed</th></tr></thead>
          <tbody>
            <tr><td class="t-h01">Engineering</td><td>&#8377;41.3L</td><td>&#8377;17.7L</td><td>&#8377;0</td></tr>
            <tr><td class="t-h01">Sales &mdash; West</td><td>&#8377;21.0L</td><td>&#8377;7.4L</td><td>&#8377;0</td></tr>
            <tr><td class="t-h01">Operations</td><td>&#8377;14.0L</td><td>&#8377;4.0L</td><td>&#8377;0</td></tr>
            <tr><td style="background: var(--outline-var)"><span class="t-h01">All departments</span></td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;76.3L</span></td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;29.1L</span></td><td style="background: var(--outline-var)"><span class="t-h01">&#8377;0</span></td></tr>
          </tbody>
        </table>
        <p class="t-helper" style="margin-top: 12px">Lapsed stays at zero until the plan year closes. It is the number that matters and the last one to appear.</p>
      </section>

      <section class="sec">
        <div class="sec-h">
          <h2 class="t-h03">Exports</h2>
          <span class="t-helper">Three can run at once</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 1px; background: var(--bs); border: 1px solid var(--bs); max-width: 900px">
          <div style="background: var(--layer); padding: 16px; display: flex; align-items: center; gap: 16px">
            <div style="flex: 1"><div class="t-h01">Awards given &middot; Jul&ndash;Sep 2026 &middot; CSV</div><div class="t-helper" style="margin-top: 4px">41 rows &middot; reference EXP&#8209;5590</div></div>
            <span class="tag tag-green">Ready</span>
            <span class="btn btn-g btn-sm">Download</span>
          </div>
          <div style="background: var(--layer); padding: 16px; display: flex; align-items: center; gap: 16px">
            <div style="flex: 1"><div class="t-h01">Flexi wallet history &middot; plan year 2026&ndash;27 &middot; Excel</div><div class="t-helper" style="margin-top: 4px">Started 3 minutes ago &middot; reference EXP&#8209;5593</div></div>
            <span class="tag tag-blue">Preparing</span>
            <span class="t-helper" style="width: 96px">About a minute left</span>
          </div>
          <div style="background: var(--layer); padding: 16px; display: flex; align-items: center; gap: 16px">
            <div style="flex: 1"><div class="t-h01">Approval history &middot; Jul&ndash;Sep 2026 &middot; CSV</div><div class="t-helper" style="margin-top: 4px">Timed out after 10 minutes &middot; reference EXP&#8209;5588</div></div>
            <span class="tag tag-red">Failed</span>
            <span class="btn btn-g btn-sm">Retry</span>
          </div>
        </div>
        <p class="t-helper" style="margin-top: 12px">A finished download stays here for 30 days. The link itself expires 15 minutes after you ask for it, so come back and press Download again rather than saving the link.</p>
      </section>

      <div class="note note-info" style="max-width: 720px">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--primary)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M9.3 8.5h1.4V15H9.3zM9.3 5h1.4v1.6H9.3z" fill="var(--primary-container)"/></svg>
        <div>
          <div class="t-h01">There is no coverage report</div>
          <div class="t-body" style="margin-top: 4px">Coverage &mdash; how many distinct people were recognised, out of everyone eligible &mdash; is the number this programme will be judged on. It cannot be reconstructed later without a headcount frozen each month, so it has to be counted from day one.</div>
        </div>
      </div>"""
)

# ---------------------------------------------------------------- Setup

SETUP = (
    page_head(
        "Setup",
        "In the order it actually happens. Nothing past the first two steps can be built until "
        "your org structure exists &mdash; every rule, budget and approval chain points back to it.",
    )
    + """
      <div style="display: grid; grid-template-columns: 300px 1fr; gap: 48px">
        <div>
          <div class="note note-info" style="margin-bottom: 24px; display: block">
            <div class="t-h01">3 of 9 complete</div>
            <div class="t-body" style="margin-top: 4px">Next: the band ladder</div>
          </div>
          <div style="display: flex; flex-direction: column">
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="var(--ok)" style="margin-top: 2px"><circle cx="8" cy="8" r="8"/><path d="M4 8.2 6.8 11l5-5.4" fill="none" stroke="#fff" stroke-width="1.4"/></svg><div><div class="t-h01">Client profile</div><div class="t-helper">Name, logo, GSTIN, billing email</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="var(--ok)" style="margin-top: 2px"><circle cx="8" cy="8" r="8"/><path d="M4 8.2 6.8 11l5-5.4" fill="none" stroke="#fff" stroke-width="1.4"/></svg><div><div class="t-h01">Modules</div><div class="t-helper">Ops only &mdash; not yours to change</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="var(--ok)" style="margin-top: 2px"><circle cx="8" cy="8" r="8"/><path d="M4 8.2 6.8 11l5-5.4" fill="none" stroke="#fff" stroke-width="1.4"/></svg><div><div class="t-h01">Departments</div><div class="t-helper">14 nodes, 3 levels</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0; border-left: 2px solid var(--int); margin-left: -2px; padding-left: 10px"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--int)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/><circle cx="8" cy="8" r="3" fill="var(--int)" stroke="none"/></svg><div><div class="t-h01">Band ladder</div><div class="t-helper">In progress &mdash; 4 of an expected 6</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--bstrong)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/></svg><div><div class="t-h01" style="color: var(--tx2)">Employee import</div><div class="t-helper">Needs departments and bands first</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--bstrong)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/></svg><div><div class="t-h01" style="color: var(--tx2)">Award types</div><div class="t-helper">Whether an award carries money is permanent once saved</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--bstrong)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/></svg><div><div class="t-h01" style="color: var(--tx2)">Budget pots</div><div class="t-helper">Scoped to a department or a manager</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--bstrong)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/></svg><div><div class="t-h01" style="color: var(--tx2)">Granting rules</div><div class="t-helper">A grant must satisfy at least one</div></div></div>
            <div style="display: flex; gap: 12px; padding: 8px 0"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--bstrong)" stroke-width="1.4" style="margin-top: 2px"><circle cx="8" cy="8" r="7"/></svg><div><div class="t-h01" style="color: var(--tx2)">Certificate templates</div><div class="t-helper">Client templates plus the global library</div></div></div>
          </div>
        </div>

        <div>
          <h2 class="t-h04" style="margin-bottom: 8px">Band ladder</h2>
          <p class="t-body" style="color: var(--tx2); max-width: 560px; margin-bottom: 24px">The order matters more than the names. Approval steps that say &ldquo;M4 and above&rdquo; and Flexi allocations that differ by band both read this ladder, so moving a rung moves who signs and who gets what. Each code has to match the grade your HRMS sends.</p>

          <table class="dt" style="border: 1px solid var(--bs); max-width: 620px; margin-bottom: 32px">
            <thead><tr><th style="width: 90px">Rank</th><th style="width: 120px">Code</th><th>Label</th><th style="width: 150px">Employees</th></tr></thead>
            <tbody>
              <tr><td>4</td><td class="mono">M4</td><td>Senior manager</td><td>38</td></tr>
              <tr><td>3</td><td>M3</td><td>Manager</td><td>214</td></tr>
              <tr><td>2</td><td>M2</td><td>Senior associate</td><td>486</td></tr>
              <tr><td>1</td><td>M1</td><td>Associate</td><td>534</td></tr>
            </tbody>
          </table>

          <h3 class="t-h02" style="margin-bottom: 16px">Not yours to change</h3>
          <div class="lock">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--tx2)" stroke-width="1.2" style="margin-top: 2px; flex-shrink: 0"><rect x="3" y="7" width="10" height="7"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7"/></svg>
            <div style="flex: 1">
              <div class="t-h01">Module switches</div>
              <div class="t-body" style="color: var(--tx2)">Flexi on &middot; Rewards on &middot; Vouchers off</div>
              <div class="t-helper" style="margin-top: 4px">A module that is off is absent, not greyed out. Vouchers are off for you, which is why there is no Vouchers destination in the rail.</div>
            </div>
            <span class="tag">Ops only</span>
          </div>
          <div class="lock">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--tx2)" stroke-width="1.2" style="margin-top: 2px; flex-shrink: 0"><rect x="3" y="7" width="10" height="7"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7"/></svg>
            <div style="flex: 1">
              <div class="t-h01">Approval chains</div>
              <div class="t-body" style="color: var(--tx2)">Resolved from the org chart</div>
              <div class="t-helper" style="margin-top: 4px">There is no approver list to maintain here. A step names a role or a band, and the portal follows your reporting lines to find the person. Reorganise in the HRMS and the chains follow.</div>
            </div>
            <span class="tag">By design</span>
          </div>
          <div class="lock">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--tx2)" stroke-width="1.2" style="margin-top: 2px; flex-shrink: 0"><rect x="3" y="7" width="10" height="7"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7"/></svg>
            <div style="flex: 1">
              <div class="t-h01">Scope is the session</div>
              <div class="t-body" style="color: var(--tx2)">You are signed in to one client, and only that one</div>
              <div class="t-helper" style="margin-top: 4px">There is no client picker anywhere in this portal — a session sees exactly one client, its own.</div>
            </div>
            <span class="tag">By design</span>
          </div>
        </div>
      </div>"""
)

if __name__ == "__main__":
    write("Budgets.dc.html", "budgets", BUDGETS)
    write("Flexi.dc.html", "flexi", FLEXI)
    write("People.dc.html", "people", PEOPLE)
    write("Reports.dc.html", "reports", REPORTS)
    write("Setup.dc.html", "setup", SETUP)
