#!/usr/bin/env python3
"""Bodies for each artboard. Run: python3 artboards.py

Content is grounded in workperks-api-reference: the real states, the real
rules and the example figures from the response samples. The vocabulary is
the admin's, not the API's — endpoint paths and field names describe how a
screen is fed, not what anyone does with it, so they live in the canvas
margin (canvas.json annotations) rather than on the product surface.
"""

from build import write, page_head, CSS, TEMPLATE

# ---------------------------------------------------------------- Home

HOME = (
    page_head(
        "Home",
        "Everything waiting on you, and where the programme stands this quarter. "
        "Nothing on this page is edited here — each figure opens the screen that owns it.",
        '<span class="btn btn-p">Give an award'
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
        'stroke-width="1.2"><path d="M8 3v10M3 8h10"/></svg></span>',
    )
    + """
      <div style="display: flex; align-items: flex-end; gap: 16px; margin-bottom: 32px">
        <div class="fld" style="margin: 0; width: 200px">
          <label>Period</label>
          <div class="in">Jul&ndash;Sep 2026
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 6l4 4 4-4"/></svg>
          </div>
        </div>
        <span class="t-helper" style="padding-bottom: 12px">Budgets run by quarter &middot; Flexi runs to 31 March 2027</span>
      </div>

      <div class="note note-warn" style="margin-bottom: 40px">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--warn)" style="flex-shrink: 0"><path d="M10 2 1 17.5h18Z"/><path d="M9.3 7.5h1.4v5.2H9.3zM9.3 13.6h1.4V15H9.3z" fill="var(--on-surface)"/></svg>
        <div style="flex: 1">
          <div class="t-h01">Your roster import finished with 12 rows rejected</div>
          <div class="t-body" style="margin-top: 2px">840 of 852 rows applied. The rejected rows changed nothing &mdash; those 12 people simply have not been created yet.</div>
        </div>
        <a href="#" class="t-body" style="align-self: flex-start; white-space: nowrap">See the rows</a>
      </div>

      <section class="sec">
        <div class="sec-h">
          <h2 class="t-h03">Needs you</h2>
          <span class="t-helper">Oldest first</span>
        </div>
        <div class="card">
          <div style="display: flex; align-items: center; gap: 24px; padding: 20px 24px">
            <span class="t-h04 num" style="min-width: 48px; text-align: right">3</span>
            <div style="flex: 1">
              <div class="t-h01">Awards awaiting your signature</div>
              <div class="t-helper" style="margin-top: 2px">The oldest has been waiting 4 days</div>
            </div>
            <span class="btn btn-g btn-sm">Review</span>
          </div>
          <div style="display: flex; align-items: center; gap: 24px; padding: 20px 24px; border-top: 1px solid var(--bs)">
            <span class="t-h04 num" style="min-width: 48px; text-align: right">12</span>
            <div style="flex: 1">
              <div class="t-h01">Roster rows rejected <span class="tag tag-red" style="margin-left: 8px">Blocks onboarding</span></div>
              <div class="t-helper" style="margin-top: 2px">Unknown department &#39;ENGG&#39; &middot; duplicate email address &middot; missing employee ID</div>
            </div>
            <span class="btn btn-g btn-sm">Fix</span>
          </div>
          <div style="display: flex; align-items: center; gap: 24px; padding: 20px 24px; border-top: 1px solid var(--bs)">
            <span class="t-h04 num" style="min-width: 48px; text-align: right">1</span>
            <div style="flex: 1">
              <div class="t-h01">Your export is ready</div>
              <div class="t-helper" style="margin-top: 2px">Awards given, Jul&ndash;Sep 2026 &middot; 41 rows &middot; the link expires in about 15 minutes</div>
            </div>
            <span class="btn btn-g btn-sm">Download</span>
          </div>
        </div>
      </section>

      <section class="sec" style="margin-bottom: 0">
        <div class="sec-h">
          <h2 class="t-h03">Where the programme is</h2>
          <a href="#" class="t-body">Open reports</a>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px">
          <div class="tile metric">
            <div>
              <div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Flexi allocated</div>
              <div class="t-h06 num">&#8377;76.3L</div>
            </div>
            <div class="t-helper">&#8377;29.1L spent &middot; nothing lapsed &middot; plan year to March 2027</div>
          </div>
          <div class="tile metric">
            <div>
              <div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Flexi spent</div>
              <div class="t-h06 num">38.2%</div>
            </div>
            <div>
              <div class="bar" style="margin-bottom: 8px"><i style="width: 38%"></i></div>
              <div class="t-helper">Of everything allocated this plan year</div>
            </div>
          </div>
          <div class="tile metric">
            <div>
              <div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Budget used &middot; Jul&ndash;Sep</div>
              <div class="t-h06 num">17.1%</div>
            </div>
            <div>
              <div class="bar" style="margin-bottom: 8px"><i style="width: 17%"></i></div>
              <div class="t-helper">&#8377;1,02,500 of &#8377;6,00,000 &middot; Engineering</div>
            </div>
          </div>
          <div class="tile metric">
            <div>
              <div class="t-label" style="color: var(--tx2); margin-bottom: 8px">Awards given</div>
              <div class="t-h06 num">41</div>
            </div>
            <div class="t-helper">All spot awards so far this quarter</div>
          </div>
        </div>
      </section>"""
)

# ---------------------------------------------------------------- Approvals

APPROVALS = (
    page_head(
        "Approvals",
        "Only the requests that are yours to sign right now &mdash; not everything you can see. "
        "A request leaves this queue the moment you act on it.",
    )
    + """
      <div class="card" style="margin-bottom: 32px">
        <div class="dt tb">
          <span class="t-h01">3 waiting</span>
          <span class="sp"></span>
          <span class="tag tag-blue">Spot awards</span>
          <span class="tag">All types</span>
          <div class="search">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" style="flex-shrink: 0"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>
            <span class="t-body">Search the queue</span>
          </div>
        </div>
        <table class="dt" style="border: none">
          <thead>
            <tr>
              <th style="width: 48px"></th>
              <th>Request</th>
              <th style="width: 130px">Type</th>
              <th style="width: 150px">Raised by</th>
              <th style="width: 90px">Step</th>
              <th style="width: 100px">Waiting</th>
              <th style="width: 210px; text-align: right">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr class="sel">
              <td><span class="cb on"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#ffffff" stroke-width="1.6"><path d="M2.5 6.2 5 8.7l4.5-5"/></svg></span></td>
              <td>
                <div class="t-h01">Spot award &#8377;2,500 to Rahul Menon</div>
                <div class="t-helper" style="margin-top: 4px">For the migration weekend &middot; reference APR&#8209;771</div>
              </td>
              <td><span class="tag tag-blue">Spot award</span></td>
              <td>Priya Nambiar</td>
              <td class="num">1 of 2</td>
              <td class="num">4 days</td>
              <td class="act">
                <span class="btn btn-g btn-sm">Reject</span>
                <span class="btn btn-p btn-sm" style="padding: 0 16px; gap: 0">Approve</span>
              </td>
            </tr>
            <tr class="sel">
              <td colspan="7" style="padding: 0 24px 24px 88px">
                <div class="t-label" style="color: var(--tx2); margin-bottom: 12px">WHO SIGNS THIS, AND IN WHAT ORDER</div>
                <div style="display: flex; align-items: stretch; gap: 24px; max-width: 720px">
                  <div style="flex: 1; border-left: 2px solid var(--ok); padding: 0 16px">
                    <div class="t-h01">Step 1 &middot; Reporting manager</div>
                    <div class="t-body" style="margin-top: 6px">Priya Nambiar &middot; <span class="tag tag-blue">Waiting on you</span></div>
                  </div>
                  <div style="flex: 1; border-left: 2px solid var(--bs); padding: 0 16px">
                    <div class="t-h01" style="color: var(--tx2)">Step 2 &middot; Band M4 and above</div>
                    <div class="t-body" style="margin-top: 6px; color: var(--tx2)">Named once step 1 is signed, not before</div>
                  </div>
                </div>
              </td>
            </tr>
            <tr>
              <td><span class="cb"></span></td>
              <td>
                <div class="t-h01">Employee of the month to Sneha Kulkarni</div>
                <div class="t-helper" style="margin-top: 4px">August winner, Customer Success &middot; reference APR&#8209;774</div>
              </td>
              <td><span class="tag tag-blue">Spot award</span></td>
              <td>Vikram Rao</td>
              <td class="num">1 of 1</td>
              <td class="num">2 days</td>
              <td class="act">
                <span class="btn btn-g btn-sm">Reject</span>
                <span class="btn btn-p btn-sm" style="padding: 0 16px; gap: 0">Approve</span>
              </td>
            </tr>
            <tr class="dis">
              <td><span class="cb off"></span></td>
              <td>
                <div class="t-h01" style="color: var(--tx2)">Gym &amp; fitness claim &#8377;4,000 &mdash; Imran Qureshi</div>
                <div class="t-helper" style="margin-top: 4px">Reference APR&#8209;780</div>
              </td>
              <td><span class="tag">Catalogue order</span></td>
              <td>Imran Qureshi</td>
              <td class="num">1 of 1</td>
              <td class="num">1 day</td>
              <td class="act">
                <span class="tag tag-red">No approver &mdash; stuck</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="note note-err" style="max-width: 720px">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--error)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke="var(--error-container)" stroke-width="1.5"/></svg>
        <div style="flex: 1">
          <div class="t-h01">One request has nobody to sign it</div>
          <div class="t-body" style="margin-top: 4px">Imran Qureshi has no reporting manager on record, so there is no one to route his claim to. It is not rejected &mdash; it is stuck, and it will sit here until his manager is set.</div>
        </div>
        <a href="#" class="t-body" style="align-self: flex-start; white-space: nowrap">Set a manager</a>
      </div>"""
)

# ---------------------------------------------------------------- Rewards

REWARDS = (
    page_head(
        "Rewards",
        "The awards people can give, who may give them, and what each one is worth. "
        "Whether an award carries money is fixed when the award type is created &mdash; it cannot be changed later.",
    )
    + """
      <div style="display: flex; gap: 0; border-bottom: 1px solid var(--bs); margin-bottom: 32px">
        <div style="padding: 12px 16px; border-bottom: 2px solid var(--int); font-size: 14px; font-weight: 600; letter-spacing: 0.16px">Award types</div>
        <div style="padding: 12px 16px; font-size: 14px; letter-spacing: 0.16px; color: var(--tx2)">Grants</div>
        <div style="padding: 12px 16px; font-size: 14px; letter-spacing: 0.16px; color: var(--tx2)">Nominations</div>
        <div style="padding: 12px 16px; font-size: 14px; letter-spacing: 0.16px; color: var(--tx2)">Rules</div>
        <div style="padding: 12px 16px; font-size: 14px; letter-spacing: 0.16px; color: var(--tx2)">Programmes</div>
      </div>

      <div class="card" style="margin-bottom: 32px">
        <div class="dt tb">
          <span class="t-h01" style="flex: 1">Award types &mdash; active first</span>
          <span class="btn btn-p btn-sm" style="padding: 0 16px; gap: 8px">Create award type</span>
        </div>
        <table class="dt" style="border: none">
          <thead>
            <tr><th style="width: 90px">Code</th><th>Label</th><th style="width: 130px">Carries money</th><th style="width: 130px">Value</th><th style="width: 190px">Certificate</th><th style="width: 160px">Reachable by</th></tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">SPOT</td>
              <td class="t-h01">Spot award</td>
              <td><span class="tag tag-green">Money</span></td>
              <td>&#8377;2,500</td>
              <td>Spot award, 2026</td>
              <td>Direct grant</td>
            </tr>
            <tr>
              <td class="mono">EOM</td>
              <td class="t-h01">Employee of the month</td>
              <td><span class="tag tag-green">Money</span></td>
              <td>&#8377;10,000</td>
              <td>Employee of the month</td>
              <td><span class="tag tag-mag">Nomination only</span></td>
            </tr>
            <tr>
              <td class="mono">KUDOS</td>
              <td class="t-h01">Kudos</td>
              <td><span class="tag tag-blue">Points</span></td>
              <td>250 points</td>
              <td class="t-helper" style="color: var(--txh)">None</td>
              <td>Direct grant</td>
            </tr>
            <tr>
              <td class="mono">VALUES</td>
              <td class="t-h01">Living our values</td>
              <td><span class="tag">Symbolic</span></td>
              <td class="t-helper" style="color: var(--txh)">No value</td>
              <td>Values, 2026</td>
              <td>Direct grant</td>
            </tr>
            <tr>
              <td class="mono">SVC5</td>
              <td class="t-h01">Five years with us</td>
              <td><span class="tag tag-green">Money</span></td>
              <td>&#8377;25,000</td>
              <td>Five-year service</td>
              <td>Direct grant</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display: grid; grid-template-columns: 380px 1fr; gap: 40px">
        <div>
          <h2 class="t-h03" style="margin-bottom: 4px">New award type</h2>
          

          <div class="fld">
            <label>Code</label>
            <div class="in"><span class="mono">SPOT</span></div>
            <div class="hint">Your own short code. Import files and exports refer to awards by this, so keep it stable once people start using it.</div>
          </div>
          <div class="fld">
            <label>Label</label>
            <div class="in">Spot award</div>
          </div>
          <div class="fld">
            <label>Does this award carry money?</label>
            <div style="display: flex; gap: 1px; background: var(--bs); border: 1px solid var(--bs)">
              <div style="flex: 1; text-align: center; padding: 10px 0; background: var(--int); color: #fff; font-size: 14px">money</div>
              <div style="flex: 1; text-align: center; padding: 10px 0; background: var(--layer); font-size: 14px">points</div>
              <div style="flex: 1; text-align: center; padding: 10px 0; background: var(--layer); font-size: 14px">symbolic</div>
            </div>
            <div class="hint">Choose this first &mdash; every field below changes with it. Only a money award has an amount.</div>
          </div>
          <div class="fld">
            <label>What it is worth</label>
            <div class="in">&#8377;2,500.00</div>
            <div class="hint">Fixed at creation. An award type that carries money can never be switched to one that does not &mdash; the history would stop adding up.</div>
          </div>
          <div style="display: flex; gap: 8px; margin-top: 32px">
            <span class="btn btn-p">Create</span>
            <span class="btn btn-g">Cancel</span>
          </div>
        </div>

        <div>
          <h2 class="t-h03" style="margin-bottom: 4px">Recent grants</h2>
          <p class="t-helper" style="margin-bottom: 16px">Newest first &middot; loads more as you scroll</p>
          <table class="dt" style="border: 1px solid var(--bs)">
            <thead><tr><th>Recipient</th><th style="width: 110px">Type</th><th style="width: 110px">Amount</th><th style="width: 130px">Budget</th><th style="width: 120px">Status</th></tr></thead>
            <tbody>
              <tr><td class="t-h01">Rahul Menon<div class="t-helper" style="margin-top: 4px">Engineering</div></td><td>Spot award</td><td class="num">&#8377;2,500</td><td>Engineering</td><td><span class="tag tag-blue">Awaiting approval</span></td></tr>
              <tr><td class="t-h01">Divya Raman<div class="t-helper" style="margin-top: 4px">Operations</div></td><td>Living our values</td><td class="t-helper" style="color: var(--txh)">&mdash;</td><td class="t-helper" style="color: var(--txh)">&mdash;</td><td><span class="tag tag-green">Issued</span></td></tr>
              <tr><td class="t-h01">Nikhil Shetty<div class="t-helper" style="margin-top: 4px">Sales &mdash; West</div></td><td>Kudos</td><td class="num">250 points</td><td class="t-helper" style="color: var(--txh)">&mdash;</td><td><span class="tag tag-green">Issued</span></td></tr>
              <tr><td class="t-h01">Sameer Kaul<div class="t-helper" style="margin-top: 4px">Engineering</div></td><td>Five years with us</td><td class="num">&#8377;25,000</td><td>Company-wide</td><td><span class="tag tag-green">Issued</span></td></tr>
            </tbody>
          </table>
          <div class="note note-info" style="margin-top: 24px">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--primary)" style="flex-shrink: 0"><circle cx="10" cy="10" r="9"/><path d="M9.3 8.5h1.4V15H9.3zM9.3 5h1.4v1.6H9.3z" fill="var(--primary-container)"/></svg>
            <div>
              <div class="t-h01">A symbolic award never touches a budget</div>
              <div class="t-body" style="margin-top: 4px">It has no amount and draws on no pot, so it can never be refused for want of funds. For a company that wants recognition without money, that is the entire product.</div>
            </div>
          </div>
        </div>
      </div>"""
)

if __name__ == "__main__":
    write("Main.dc.html", "home", HOME)
    write("Approvals.dc.html", "approvals", APPROVALS)
    write("Rewards.dc.html", "rewards", REWARDS)
