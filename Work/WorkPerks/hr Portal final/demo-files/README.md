# The demo: sign in, upload the files, the portal is BFHL

Everything here is made up. No real Bajaj Finserv Health data, and nothing in
this flow touches the live Supabase — every upload is read in the browser and
kept in the browser.

Run the portal at **http://localhost:5181**:

    ANTHROPIC_API_KEY=sk-ant-... ./start-portal.sh

That starts the portal and the **policy reader** (`ask/policy-reader.mjs`), which
sends each uploaded policy document to Claude. With it, Policy intake reads any
company's documents — a PDF saved from Word or a browser, tables, "INR 6 lakh",
its own department names — and every figure is shown with the sentence it came
from before HR applies it. Departments, bands and benefit categories the portal
does not have are marked **new** and created on Apply; the employee sheet does
the same for its departments and bands.

Without a key the portal still runs, and Policy intake falls back to its
built-in reader and says so. The built-in reader only understands simple
documents like the ones in this folder — which were generated to suit it, so
they are not a test of the portal. Test it with a real policy.

## The files

| File | What it is | Where it goes |
|---|---|---|
| `bfhl-employee-master.csv` | 108 people, 6 departments, 6 bands, real reporting lines | Set up your company → step 1 |
| `BFHL-Recognition-Policy-FY2026-27.pdf` | 4 awards, 6 department budgets, the approval rules | Policy intake |
| `BFHL-Flexi-Allowance-Bands-FY2026-27.pdf` | The band × category allowance grid, FY2026-27 | Policy intake |
| `bfhl-awards-given-Q2.csv` | 115 awards given 1 Jul – 20 Aug: 112 the policy allows, 3 it refuses | Set up your company → step 4 (optional) |

The `.txt` beside each PDF is the source the PDF was generated from. Edit the
text, re-run the generator, and the PDF follows — but the PDF is what the
demo uploads, because reading a real PDF is the point.

## The script

1. **Sign in.** Any name at `bfhl.in` or `bajajfinservhealth.in`, any password.
   Try a gmail address first — it is refused, which is the only thing the gate
   actually does. Two accounts matter, and they see different portals:

   | Account | Is | Can |
   |---|---|---|
   | `sarita.prakash@bfhl.in` | HR admin | Everything, including setting the company up, budgets, award values, going live, and approving what the HR team asks for |
   | `amisha.bhatia@bfhl.in` | HR team | Runs the programme day to day. Anything that changes cost or reach is a request that goes to Sarita |

   The role switcher in the top bar moves between them without signing out.

2. **Land on "Set up your company".** Sign in as Sarita: first sign-in goes
   here on its own. Three steps, and each one reads what is actually in the
   portal rather than ticking a box somebody pressed. Amisha sees the same
   screen read only — what is loaded, and who to ask — because the band grid
   decides what every band is paid.

3. **Upload the employee sheet.** 108 rows are parsed, mapped to the portal's
   own departments and bands, and shown as a summary before anything is
   written. Sarita and Amisha are already in the portal, so they are listed as
   *already in the portal, skipped* and 106 import. Nothing is saved until
   Import. Afterwards the People screen holds 122 — the 106 imported plus the
   16 the portal shipped with.

4. **Upload the recognition policy.** Every number it proposes appears with the
   sentence it came from. Apply writes 4 awards, 6 budgets and the rules,
   including the ₹5,000 signature threshold.

5. **Upload the band grid.** Six bands, seven categories, 42 cells. Each band is
   checked against the total the document states for it, and the screen shows
   what each band is funded now against what the document proposes — M1 mobile
   handset moves from ₹24,000 to ₹26,000, D1's total from ₹1,52,400 to
   ₹1,65,000.

6. **Upload the awards given so far (optional).** Step 4 checks every row
   against the policy: 112 import (₹1,51,000, 66 people), and three are
   refused with the rule that refused them — a Kudos to someone serving
   notice, a self-award, and a Spot Award written as ₹3,000. The two Star
   Performer Awards (above ₹5,000) arrive waiting for HR sign-off.

   Choosing a policy PDF only *reads* it. Nothing is saved until **Apply** —
   the bar at the top of Policy intake says so, and the setup card shows
   "read, not applied" until you do. Each step ticks as soon as it is in,
   in any order.

7. **Complete setup.** "Complete setup and open dashboard" unlocks once steps
   1–3 are in. Until Sarita presses it there is no sidebar and no dashboard,
   and Amisha sees "waiting for Sarita Prakash to complete setup". After it,
   both land on the portal's normal dashboard, filled from the files:
   approvals, coverage, budget used, awards per month, the six department
   budgets under Budget health and Money about to be wasted, managers who
   have not given yet, and Coming up / the calendar (five-year anniversaries
   from joining dates, Star Performer due, quarter end). The portal's clock
   is 21 August 2026, so the awards file stops on the 20th.

   Policy awards can be given straight away: applying the policy writes the
   rule that managers give them, and each is charged to the recipient's
   department budget. Approving on the dashboard or on Approvals moves the
   money from reserved to spent.

8. **Look at the plan.** Flexi → The plan shows the new grid.

## Things worth knowing before you demo

- **Uploading the same sheet twice** skips the two HR accounts and rejects the
  other 106 as duplicates, with the reason per row. That is the importer
  working, but do not do it on stage by accident.
- **After setup the awards are the policy's four** (Spot Award, Star Performer
  Award, Kudos Voucher, Long Service Award). The demo's own awards and budgets
  stay in the data but are no longer shown.

- **Four people are serving notice and three have left**, so the rule about not
  awarding a leaver has somebody to refuse.
- **To start over**, use Start over in the data source box (bottom left; the
  arrow folds it to one line). It clears the data and the setup progress,
  including "setup complete".

## Regenerating

    python3 gen_employees.py                       # the sheet
    python3 gen_awards.py                          # awards given this quarter (reads the sheet)
    python3 gen_pdf.py <source.txt> <out.pdf> "<title>"   # either policy

Both scripts sit in this folder. The sheet is seeded, so regenerating gives the
same 108 rows rather than a new company.
