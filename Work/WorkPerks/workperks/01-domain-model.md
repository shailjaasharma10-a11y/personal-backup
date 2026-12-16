# 01 — Domain Model and Glossary: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 1 approval.

## Glossary

Every later artifact uses these words with exactly this meaning. If a later phase needs a new term, it gets added here, not invented inline.

| Term | Definition |
|---|---|
| Employer | The company that funds and configures benefits for its people on WorkPerks. |
| Employee | A person made eligible for benefits by one employer's configuration. |
| Grade band | The employer-defined level an employee sits in. It no longer drives any wallet balance directly under the revised funding model. It may still gate which flexi heads apply, which is an open question, not a settled rule, see OPEN-QUESTIONS.md. |
| Benefit head | One named category of flexi spend, such as gym or LTA, each declared and taxed separately. |
| Flexi | The employee's own money, declared through payroll, one sub-balance per benefit head. Previously called Pool 1. Unchanged by the funding model revision. |
| Reward grant | A discrete, employer-funded credit to one named employee's wallet, funded from the employer's engagement budget. It lands in that person's wallet only at the moment it is granted. Most employees hold none at any given time. Replaces what this document previously called Pool 2. |
| Engagement budget | The employer's own budget behind reward grants. It stays at the employer level and is never loaded into an employee wallet as a standing balance, only individual grants move money into a wallet. |
| Money type | Either of the two funding streams behind a wallet: flexi or reward. Replaces the old Pool 1 / Pool 2 terminology. |
| Entitlement | The rupee amount an employee is currently allowed to spend against one flexi head, as read from payroll. A reward grant is not an entitlement in this sense, it is a one-time credit from a discrete event, not a computed or declared allowance. |
| Wallet | The computed view of everything one employee can spend, shown as a set of flexi-head balances plus one reward balance, never as one number. |
| Ledger account | A running balance that ledger entries post against — one per employee per benefit head, one per employee for reward money, plus employer funding, supplier payable, and clearing accounts. |
| Ledger entry | One immutable, balanced posting recording a single movement of value between two ledger accounts. |
| Hold | A ledger entry that reserves value against one booking, reducing what's available without yet reducing the underlying balance. |
| Capture | The ledger entry that turns a hold into a permanent reduction in balance, once a booking is delivered. |
| Release | The ledger entry that cancels a hold and returns the reserved value to available balance, with nothing spent. |
| Refund | A reversing ledger entry that returns previously captured value to the wallet after the fact. |
| Expiry | The point at which unused flexi or reward money stops being spendable and must be swept or returned. |
| Sweep | The flexi expiry action: unused value goes to the employer and is taxed to the employee. Previously called the Pool 1 sweep. |
| Return | The reward expiry action: an unspent reward grant goes back to the employer, with no tax consequence. Previously called the Pool 2 return. |
| Booking reference | The external identifier from the booking system (T4) that a hold, capture or release names as its cause. |
| Settlement batch | A group of captured ledger entries for one supplier over one cycle, handed to settlement for payment. |
| Reconciliation break | A mismatch between two systems' view of the same money — feed vs ledger, ledger vs settlement, or settlement vs bank — that needs manual resolution. |

## Entity relationship description

**Employer** is the root of every other entity. It has many **Employees**, and it defines its own **BenefitHead** basket — there is no statutory list of flexi components, so each employer's set of heads, their names and their caps are that employer's own configuration (wp-010). An employer also owns one or more **PoolConfig** records: a Pool 2 budget amount per grade band per category, effective-dated so a mid-cycle change doesn't rewrite history.

Each **Employee** belongs to one employer and carries a grade band, location, department and status (active, leaver). An employee has one **Entitlement** per benefit head: for Pool 1 heads the amount comes from their payroll declaration; for Pool 2 the amount is derived from the matching PoolConfig row for their grade band. Every entitlement carries an as-of date and a freshness state, because it is read from a batch file, not a live feed (wp-085).

**Wallet** is not a table. It is the computed view, per employee, of their ledger account balances grouped by pool and head. It exists in the diagram because the spec needs to talk about it, not because it is persisted separately from the ledger accounts underneath it.

Each employee has one **LedgerAccount** per benefit head (Pool 1) and per Pool 2 category, so that gym money and LTA money never sit in a single fungible number — mixing them would break the separate tax position each head carries. Ledger accounts also exist for the employer's funding side, for supplier payables, and for expiry clearing, so every rupee's counterpart account is explicit.

**LedgerEntry** rows post against ledger accounts in balanced pairs; a **Hold** is a specific kind of entry (or entry pair) that names exactly one **BookingRef** — a pointer to the external T4 booking, not something the wallet engine owns. A hold either becomes a capture or a release; it cannot do both and cannot expire silently without a release entry recording why.

Captured entries destined for a supplier are grouped into a **SettlementBatch**, owned by settlement (T9) but populated from wallet-engine entries. Every state change on any of the above — an entitlement update, a ledger entry posting, a hold resolving, a batch opening — produces an **AuditEvent**: immutable, with actor, timestamp, reason code and correlation id, per HARD CONSTRAINT 7.

```mermaid
erDiagram
    EMPLOYER ||--o{ EMPLOYEE : employs
    EMPLOYER ||--o{ BENEFIT_HEAD : "defines its own basket of"
    EMPLOYER ||--o{ POOL_CONFIG : "sets Pool 2 budget via"
    EMPLOYEE ||--o{ ENTITLEMENT : "has one per head"
    BENEFIT_HEAD ||--o{ ENTITLEMENT : "sources amount for"
    POOL_CONFIG ||--o{ ENTITLEMENT : "sources Pool 2 amount for"
    EMPLOYEE ||--o{ LEDGER_ACCOUNT : "owns one per head/category"
    LEDGER_ACCOUNT ||--o{ LEDGER_ENTRY : "receives postings"
    LEDGER_ENTRY ||--o| HOLD : "may represent a"
    HOLD ||--|| BOOKING_REF : "references exactly one"
    LEDGER_ENTRY }o--o| SETTLEMENT_BATCH : "captured entries group into"
    LEDGER_ENTRY ||--|| AUDIT_EVENT : "every posting emits an"
    HOLD ||--o{ AUDIT_EVENT : "every transition emits an"
    ENTITLEMENT ||--o{ AUDIT_EVENT : "every change emits an"

    EMPLOYER {
        string id
        string name
    }
    EMPLOYEE {
        string id
        string employer_id
        string grade_band
        string location
        string department
        string status
    }
    BENEFIT_HEAD {
        string id
        string employer_id
        string name
        string pool
        string tax_treatment
        decimal annual_cap
    }
    POOL_CONFIG {
        string id
        string employer_id
        string grade_band
        string category
        decimal budget_amount
        date effective_from
        date effective_to
    }
    ENTITLEMENT {
        string id
        string employee_id
        string benefit_head_id
        decimal amount
        decimal consumed_amount
        date as_of_date
        string freshness_state
    }
    LEDGER_ACCOUNT {
        string id
        string employer_id
        string employee_id
        string benefit_head_id
        string account_type
        string currency
    }
    LEDGER_ENTRY {
        string id
        string ledger_account_id
        string pair_entry_id
        decimal amount
        string direction
        string state
        string cause_type
        string cause_id
        string actor
        string correlation_id
    }
    HOLD {
        string id
        string booking_ref_id
        string channel
        string status
        datetime ttl_expires_at
    }
    BOOKING_REF {
        string id
        string external_booking_id
    }
    SETTLEMENT_BATCH {
        string id
        string supplier_id
        string status
    }
    AUDIT_EVENT {
        string id
        string entity_type
        string entity_id
        string event_type
        string actor
        string reason_code
        string correlation_id
        datetime timestamp
    }
```

## The pool model

Pool 1 is **per-head**. Gym and LTA are separate sub-balances with separate tax rules (per R2, not yet run — the exact head list, caps and tax treatment per head are still unknown; this model only fixes the structure, not the values). A LedgerAccount exists per employee per Pool 1 head.

Pool 2 is **per-employer-category-budget by grade band**, set through PoolConfig and effective-dated so a mid-cycle change doesn't retroactively rewrite what already happened.

**A "wallet balance" shown to an employee is a computed view over these sub-balances, never a single fungible number.** Collapsing gym, LTA and a Pool 2 wellness budget into one figure would let value silently cross a boundary it has a different tax position on either side of — the closed-loop and no-fungibility constraints (wp-032) apply across heads inside one employee's own wallet, not just across employees.

## Multi-tenancy

Every entity above carries an `employer_id`, directly or through its parent. Isolation is hard: no query, no report and no cross-employer aggregate is allowed to read across employer boundaries by default. This follows T10's requirement (wp-115) and is a property of the schema, not an application-layer filter that could be forgotten in one code path.

---

**CHECKPOINT 1.** Review the glossary, the ER model, the pool model and the multi-tenancy statement above. Two structuring choices are worth your explicit sign-off before Phase 2 builds the ledger on top of them (see DECISIONS.md D1.1 and D1.2): BenefitHead as employer-scoped, and one LedgerAccount per employee per head/category rather than per pool.
