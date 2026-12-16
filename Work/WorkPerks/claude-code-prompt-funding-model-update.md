# Claude Code prompt — update the wallet engine spec pack for the revised funding model

Paste everything below into Claude Code, in the folder holding the wallet engine markdown files.

---

I need you to update a spec pack for a corporate benefits wallet. A product decision has changed how wallets get funded, and the change ripples through most of the documents. Read all of them before editing anything.

Files in scope: `00-scope-contract.md`, `01-domain-model.md` (if present), `02-ledger-spec.md`, `03-entitlement-spec.md`, `04-redemption-lifecycle.md`, `05-settlement-reconciliation.md`, `06-api-contracts.md`, `07-edge-cases-tests.md`, `08-review.md`, `09-handoff-summary.md`, `DECISIONS.md`, `OPEN-QUESTIONS.md`, `wallet-api.yaml`.

## What changed

The pack currently models two pools that both load into an employee wallet:

- **Pool 1** — flexi, declared by the employee, arrives on the payroll file
- **Pool 2** — an employer budget per grade band per category, loaded as a lump sum into each employee's wallet at cycle start

**Pool 2 as currently specified no longer exists.** The employer's engagement budget stays at the employer level. It is never loaded into an employee wallet and never becomes a per-employee balance.

The revised model:

1. **Flexi (previously Pool 1) is unchanged.** Employee declares it, payroll file carries it, it loads per benefit head, it sweeps at FY end and is paid out to the employee as taxable salary.
2. **Monetary rewards are the only other thing that enters a wallet.** A reward is granted to a named individual as a discrete event, funded from the employer's engagement budget. It appears in that person's wallet only at the moment it is granted. Most employees will have none at any given time.
3. **Employer-funded programmes open to all employees are out of scope for this module entirely.** Health camps, step challenges, on-site events. Employees consume them, no wallet is involved, and this ledger does not track them. Do not invent a posting rule for them. Add them to the OUT list and note that if they ever need ledger visibility, that is a separate decision.

## How to make the edits

**Preserve the existing conventions exactly.** Every decision carries a `PROPOSED` or `ASSUMPTION` label at the point it is introduced and again in `DECISIONS.md`. Every open item is logged in `OPEN-QUESTIONS.md` grouped by who can answer it. Keep both patterns.

**Do not silently delete superseded decisions.** In `DECISIONS.md`, mark them `SUPERSEDED` with a one-line note pointing at the decision that replaces them, and keep the original row. The audit trail of why the design moved is the point of that file.

**Do not invent numbers.** Where the new model needs a figure that does not exist — how long a reward stays valid, for example — state the gap, label it, and log it as an open question. Do not fill it with a plausible default.

**House rule:** no em-dashes in prose anywhere in these files. Use commas or full stops. The existing files violate this throughout, so fix it as you go in any paragraph you touch.

## Per-file guidance

Use this as a starting map, not a complete list. If you find a dependency I have not named, fix it and tell me.

**`00-scope-contract.md`** — IN list: entitlement is now flexi plus reward grants, not Pool 1 plus Pool 2 config. OUT list: add open-to-all employer-funded programmes. Hard constraint 2 currently says Pool 2 leftovers go back to the employer and get reported as a miss; reword for reward money and note the engagement budget has nothing to return because it never left.

**`02-ledger-spec.md`** — `EMPLOYEE_WALLET` scope changes from "per benefit head (Pool 1) or per Pool 2 category" to flexi heads plus a reward account. Decide and label whether reward money is one account per employee or is scoped narrower, and say why. `EXPIRY_CLEARING` per employer per pool becomes per employer per money type. In the postings table, the Load row's cause changes from "PoolConfig cycle (Pool 2)" to a reward grant event, and Expire-return changes accordingly. Check whether any of the ten invariants need rewording; I do not think they do, but verify rather than assume.

**`03-entitlement-spec.md`** — the largest edit. Input 3 (employer Pool 2 config) is replaced by reward grant events; specify the shape of that event. Delete or rewrite D3.6 (Pool 2 mid-year joiner pro-rata), D3.7 (mid-cycle grade change), and D3.9 (policy change mid-cycle) — all three existed only because Pool 2 was a computed per-person balance, and the change removes the problem they solved rather than solving it differently. Say that explicitly rather than just deleting them. The payroll-versus-HRMS conflict rule needs revisiting since Pool 2 no longer depends on grade band. Add: what happens to an unspent reward when someone leaves.

**`04-redemption-lifecycle.md`** — split priority becomes flexi, then reward money, then the employee-funded remainder, and note that the middle leg is often absent. Expiry journeys: keep the flexi sweep, replace the Pool 2 return with reward expiry, and flag that the reward expiry period is undecided.

**`05-settlement-reconciliation.md`** — `total_loaded_pool2` becomes reward totals. Add a line stating that programme spend is settled outside this module, so the reconciliation report does not attempt to cover it.

**`06-api-contracts.md` and `wallet-api.yaml`** — the `POST /pool2-config` endpoint no longer makes sense; replace it with a reward grant endpoint, keeping the idempotency requirement since a retried grant must not double-post. Update the balance response shape, the unused report, and any Pool 2 field names. Keep the forbidden-endpoints section as is, and consider whether "no employee top-up" needs rewording now that rewards are a legitimate credit path (the distinction is that the employer grants it, not the employee).

**`07-edge-cases-tests.md`** — rows 1, 4, 5 and 6 are all Pool 2 lifecycle cases that no longer apply in that form. Rewrite or remove them, and say which. Add new cases: a reward granted then the employee leaves; a reward granted against a budget the employer later disputes; a reward granted to someone with no flexi declaration at all.

**`08-review.md`** — regenerate the sign-off table so it matches the revised `DECISIONS.md`, and update the hard-constraints enforcement table.

**`09-handoff-summary.md`** — rewrite the two-page summary. The "five biggest decisions" section needs the funding model change in it, because a reader who only sees this file must not walk away with the old two-pool picture.

**`OPEN-QUESTIONS.md`** — add at minimum: how a reward is taxed once it lands in a wallet, whether reward money is spendable across the whole catalogue or restricted to part of it, how long a reward stays valid, and whether open-to-all programme spend ever needs to appear in this ledger.

## Before you start

Read every file first, then give me a short written plan of what you intend to change and anything you think I have got wrong. Do not edit until I have replied to the plan.
