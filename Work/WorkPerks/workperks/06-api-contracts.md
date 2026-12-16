# 06 — API Contracts: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 6 approval. Companion file: `wallet-api.yaml` (OpenAPI 3.1, REST endpoints only — the Intelligence event stream isn't REST and is documented inline below).

## Shared error catalogue

Used across every endpoint below; individual tables only list which of these actually apply to that endpoint.

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Malformed request |
| `UNAUTHENTICATED` | 401 | No or invalid credentials |
| `FORBIDDEN_TENANT` | 403 | Caller's token tenant doesn't match the requested `employer_id` — multi-tenancy enforcement, never a soft filter |
| `NOT_FOUND` | 404 | |
| `WALLET_INSUFFICIENT_AVAILABLE` | 409 | Hold rejected — available balance doesn't cover it (Phase 2) |
| `INVALID_REPLAY` | 409 | Idempotency key reused with a different payload (Phase 2) |
| `INTERNAL_ERROR` | 500 | |

## Employee Platform

| Endpoint | Auth | Request | Response | Errors | Idempotency | Invariant it must never violate |
|---|---|---|---|---|---|---|
| `GET /v1/wallet/balance` | Employee's own SSO session, tenant-scoped to their employer | `employee_id` (must match the session) | Per-head breakdown: pool, head, ledger balance, active holds, available balance, freshness state, as-of date, expiry date, plus a grand total *for display only* | `UNAUTHENTICATED`, `FORBIDDEN_TENANT`, `NOT_FOUND` | N/A (read-only) | Never returns a single fungible number without the per-head breakdown alongside it — collapsing heads here is exactly the fungibility Phase 1's pool model rules out. |
| `GET /v1/wallet/affordability` | Employee's own SSO session | `employee_id`, `sku_id` | Read-only run of the Phase 4 split algorithm: covered-by-pool breakdown, employee-funded remainder, whether fully covered | `UNAUTHENTICATED`, `FORBIDDEN_TENANT`, `NOT_FOUND` | N/A (read-only, no side effects) | Never places a hold — this is a preview only. |
| `POST /v1/wallet/holds` | Employee's own SSO session, or booking system acting on their behalf | `Idempotency-Key` header, `booking_ref`, `sku_id`, `employee_id`, `channel` | `hold_group_id` plus one allocation per contributing head (per Phase 4's multi-pool split), each with its own `hold_id`, TTL | `VALIDATION_ERROR`, `WALLET_INSUFFICIENT_AVAILABLE`, `INVALID_REPLAY`, `FORBIDDEN_TENANT` | Required — same key + same payload returns the original result; same key + different payload is `INVALID_REPLAY` (Phase 2) | Never allows a hold to exceed available balance (invariant 2); never produces a hold with no `booking_ref` (invariant 3). |
| Booking-event consumption | Internal, service-to-service only — T4 calls this, not Employee Platform's client | `booking_ref`, `event_type` (requested/confirmed/delivered/cancelled/failed/no_show), timestamp, reason | 202 accepted, async processing per Phase 4's event table | `VALIDATION_ERROR`, `INVALID_REPLAY` | Required, keyed by `booking_ref` + `event_type` + external event id | Never captures on an ambiguous event — defaults to release per HARD CONSTRAINT 5. Not exposed in the public API surface; listed here for completeness, defined as an internal path in the YAML. |

## Employer Platform

| Endpoint | Auth | Request | Response | Errors | Idempotency | Invariant it must never violate |
|---|---|---|---|---|---|---|
| `GET /v1/employer/{employer_id}/utilisation` | Employer console session, tenant-scoped | `period` | Eligible count, active participant count, participation rate, breakdown by head | `UNAUTHENTICATED`, `FORBIDDEN_TENANT` | N/A | Denominator is always everyone eligible, never active users (wp-130 rule 1) — this is enforced in the response shape itself, `eligible_count` is always present and always the denominator. |
| `GET /v1/employer/{employer_id}/balance-timeseries` | Employer console session | `period` | Time series: date, total loaded, total available, total captured — the depleting-balance view that is itself the ROI report (wp-031) | `UNAUTHENTICATED`, `FORBIDDEN_TENANT` | N/A | Never presents captured/swept value as if it were still available. |
| `GET /v1/employer/{employer_id}/unused-report` | Employer console session | `period` | Pool 1 swept total, Pool 2 returned total, per-head/category breakdown — the our-miss report | `UNAUTHENTICATED`, `FORBIDDEN_TENANT` | N/A | Never omits or downplays this figure — wp-033/wp-130 rule 2 require it reported, not hidden. |
| `POST /v1/employer/{employer_id}/pool2-config` | Employer console session, admin role | `Idempotency-Key` header, `grade_band`, `category`, `budget_amount`, `effective_from` | The created/updated `PoolConfig` row; triggers the Phase 3 policy-change posting if it overlaps a period with existing spend | `VALIDATION_ERROR`, `INVALID_REPLAY`, `FORBIDDEN_TENANT` | Required — a config write triggers real ledger postings (Phase 3, D3.9), so a retried request must not double-post | Never claws back already-captured value (Phase 3's policy-change rule) — enforced at the posting layer this endpoint triggers, not just at the API layer. |

## Marketplace

| Endpoint | Auth | Request | Response | Errors | Idempotency | Invariant it must never violate |
|---|---|---|---|---|---|---|
| `GET /v1/catalogue/{sku_id}/pool-eligibility` | Service-to-service (Marketplace backend) | `sku_id` | Eligible pools, eligible heads, price — the static, non-employee-specific eligibility, distinct from the personalised `/affordability` check above | `UNAUTHENTICATED`, `NOT_FOUND` | N/A | Never returns employee-specific balance data — this endpoint answers "what can this SKU draw from," not "can this person afford it." |

## Benefits Intelligence

**Event stream contract** (not REST, not in the OpenAPI file): the wallet engine publishes every `AuditEvent` and `LedgerEntry` posting to an append-only stream, at-least-once delivery. Consumers dedupe by `event_id`. Schema per message: `event_id`, `entity_type`, `entity_id`, `event_type`, `employer_id`, `employee_id` (nullable), `actor`, `reason_code`, `correlation_id`, `timestamp`, plus the entity's own fields at time of the event. This is Seam 4 (Phase 0) made concrete: one-way, wallet → intelligence, no write path back.

| Endpoint | Auth | Request | Response | Errors | Idempotency | Invariant it must never violate |
|---|---|---|---|---|---|---|
| `GET /v1/intelligence/urgency-signals` | Service-to-service (Intelligence backend) | `employer_id`, `as_of` | Array of the Phase 4 urgency fields: `employee_id`, `benefit_head_id`, `unused_amount`, `days_to_expiry`, `expiry_date`, `as_of_date` | `UNAUTHENTICATED`, `FORBIDDEN_TENANT` | N/A | Never includes a write path — Intelligence consumes signals, it does not influence balance. |

## Commercial Operations

| Endpoint | Auth | Request | Response | Errors | Idempotency | Invariant it must never violate |
|---|---|---|---|---|---|---|
| `GET /v1/commercial/captured-value` | Service-to-service (Commercial Ops backend) | `employer_id`, `category`, `period` | Captured total, booking count | `UNAUTHENTICATED`, `FORBIDDEN_TENANT` | N/A | Never includes held-but-uncaptured value as if it were realised — only settled Capture entries count. |

## Endpoints that must NOT exist

Written down explicitly so no future sprint adds them without someone having to consciously override this document:

- **Any transfer endpoint** — moving value from one employee's wallet to another, or to any third party. There is no posting rule in Phase 2 whose credit side supports this, and there must never be one (invariant 6, closed-loop).
- **Any cash-out endpoint** — converting wallet balance to cash, bank transfer, or UPI payout to the employee. This is exactly the line that would turn a closed-loop instrument into a regulated payment product (wp-032).
- **Any employee top-up endpoint** — an employee adding their own money into the wallet. The wallet is funded only by payroll declaration (Pool 1) and employer config (Pool 2); nothing else ever credits an `EMPLOYEE_WALLET` account.
- **Any balance-edit endpoint** — a direct PATCH/PUT to a wallet balance. Every balance change happens through a typed posting (Load, Capture, Release, Refund, Expire, policy-change) with a cause and an actor. There is no generic "set the balance to X" operation anywhere, including for ops — a correction is a reversing entry, never an edit (Phase 2 immutability rule).

---

**CHECKPOINT 6.** Please review the consumer-by-consumer endpoint list, the forbidden-endpoints section in particular, and `wallet-api.yaml` before Phase 7 (edge case matrix and test plan).
