# WorkPerks — Supabase schema and data flow

A handover document. Everything below was read from the live database on
**14 August 2026**, not from memory or migration files — the two have drifted in
places, and the database is the source of truth.

Supabase project ref: `vkyxfntunmbxeujpnnjd` · region `ap-northeast-2` · Postgres 17 + PostGIS

> **If the database seems unreachable**, check the project status before debugging
> credentials. Free-tier projects pause after ~7 days idle and every query then
> fails with `Connection terminated due to connection timeout`, which looks
> exactly like a bad key. `GET https://api.supabase.com/v1/projects/<ref>` reports
> `INACTIVE`; only a human can restore it from the dashboard.

---

## 1. The one-paragraph version

A vendor enters the system as a **prospect** (scraped from Google Places), gets
called by ops, becomes a **supplier** (the onboarding pipeline), and once live is
published as a **provider** with **centers** and a **catalogue** of services. The
customer-facing storefront reads that catalogue and writes **storefront_order**.
Four stages, three apps, one database.

```
 SOURCING            ONBOARDING              CATALOGUE                STOREFRONT
 ────────            ──────────              ─────────                ──────────
 prospect     ──►    suppliers        ──►    provider          ──►    listing (matview)
 (Places)            (9-stage flow)          center                   │
 pincode_target      documents               catalogue                ▼
 prospect_review     commercial_terms        variant            storefront_order
 prospect_photo      vendor_draft            occurrence         customer
                                             schedule
   ops console         ops console            ops console         storefront
   :3002               :3002                  :3002               :3004
```

The three arrows are the handoffs, and each is a specific function:

| From → to | Mechanism |
|---|---|
| prospect → suppliers | `convert_prospect(uuid, actor)` |
| vendor form → provider/center/catalogue | `publish_vendor_draft(uuid)` |
| catalogue → listing | `refresh_listing()` (materialized view) |

---

## 2. Apps, ports, and who holds which key

| App | Directory | Port | Data access |
|---|---|---|---|
| Vendor onboarding | `workperks-supplier-onboarding-v1 1/` | FE 3000, API 3001 | Express API holds service-role key |
| Ops console | `workperks-ops-console 1/` | FE 3002, API 3003 | Express API holds service-role key |
| Customer storefront | `workperks-storefront/` | 3004 | **Direct to Supabase** with the publishable key |

**This asymmetry is deliberate and is the most important thing to understand
before touching RLS.**

The two internal apps proxy everything through Express (`server/index.ts`), which
holds `SUPABASE_SERVICE_ROLE_KEY` and therefore bypasses RLS entirely. The
browser bundles contain no Supabase credentials at all — verified: zero matches
for `supabase` in the ops console's built JS.

The storefront has no server. It ships `VITE_SUPABASE_PUBLISHABLE_KEY` to the
browser and relies on RLS policies to decide what an anonymous visitor may read.
That is why the policies in §5 exist, and why loosening them is a public data
exposure rather than an internal convenience.

`npm run dev` in either internal app starts **both** its API and its frontend via
`concurrently`. If the API is down the frontend loads but every screen errors.

Ops console sign-in is mock auth: any email present and active in `ops_users`,
then **any** 6-digit code. The OTP is not verified. Do not ship this.

---

## 3. Stage 1 — Sourcing (prospects)

Vendors discovered from the Google Places API, before anyone has contacted them.

| Table | Rows | What it is |
|---|---|---|
| `prospect` | 2,266 | One row per real-world business we might onboard |
| `prospect_review` | 5,899 | Up to 5 Google reviews per prospect, with text and author |
| `prospect_photo` | 4,742 | Photo references + resolved image URLs |
| `prospect_activity` | 3,321 | Status-change timeline, mirrors `activity_log` |
| `pincode_target` | 46 | The search grid — which pincodes to sweep, and why |
| `places_sweep` | 139 | One row per API request, with estimated cost |
| `scoring_weight` | 9 | The lead-scoring model, as editable data |
| `review_theme` | 10 | Keyword patterns for the composed review summary |

### Why `prospect` is not `suppliers`

`suppliers` is a **post-signup** pipeline: a row exists from the moment a vendor
signs in, and `stage` defaults to `'Submitted'`. A Places-scraped gym has never
heard of us. Putting it in `suppliers` would drop an uncontacted lead straight
into the ops review queue — a bug this project already hit once.

The signal for "this vendor actually applied" is **`submitted_at IS NOT NULL`**,
never `stage` alone. Every ops-facing query over `suppliers` must filter on it.
`convert_prospect()` deliberately leaves `submitted_at` null for exactly this
reason.

### Lead scoring — signals are stored, weights are data

`prospect.score` (0–100) is **derived**, never hand-entered. Every input is a real
column (`phone`, `rating`, `rating_count`, `website`, `open_days`, `latitude`,
`benefit_ids`, `business_status`), and the weights live in the `scoring_weight`
table, not in code.

So changing the model costs nothing and needs no re-fetching:

```sql
update scoring_weight set weight = 30 where signal = 'phone';
select rescore_all();   -- recomputes all 2,266, zero API calls
```

`prospect.score_breakdown` (jsonb) stores each signal's contribution for that
row, so any score is explainable:

```json
{"phone": 22, "rating": 20.4, "rating_count": 15, "website": 10,
 "benefit_tagged": 10, "operational": 10, "open_days": 8, "geo": 5}
```

`priority` (1–4) follows the score in bands (70+/50+/30+), **unless a human has
set it** — the trigger detects a hand-set priority by checking whether the old
priority still matches the band the old score implied, and leaves it alone if not.

### `prospect_status` — 11 values

```
new · enriched · qualified · contacted · interested · negotiating
converted · rejected · unreachable · duplicate · out_of_scope
```

- `out_of_scope` parks leads in categories we decided not to pursue (labs,
  clinics, dental, pharmacy, nutrition, hotels). **516 rows** sit here. They are
  parked rather than deleted because the API spend is already sunk and a category
  may come back.
- A `rejected` row **must** carry `reject_reason` — enforced by a CHECK.
- A `converted` row **must** have `converted_supplier_id` or
  `converted_provider_id` — also a CHECK. This means **you cannot delete a
  supplier before the prospect that points at it**; the FK is `SET NULL` and the
  CHECK then fails. Delete the prospect first.

### Composed summaries — and why Google's are absent

Two text fields are composed by the database, not fetched:

**`location_brief`** — from Google's `addressDescriptor` (landmarks with spatial
relationships plus containing areas), via `compose_location_brief()`:

> *"Across the road from RSB Transmission, around the corner from Grevillea. In
> Magarpatta, Hadapsar."*

**`review_summary`** — from `prospect_review` text, via
`compose_review_summary()`, which counts how many positive vs critical reviews
mention each theme in `review_theme`:

> *"Of 5 sampled reviews, 1 positive and 4 critical. Complaints mention
> cleanliness, equipment & facilities, price & value."*

This is **extractive, not generative** — every clause is a count of words somebody
actually wrote. That was a deliberate choice: a hallucinated "customers love the
friendly staff" would be worse than no summary.

> **Google's own Gemini summaries are region-restricted, not paywalled.**
> `reviewSummary` and `generativeSummary` return full prose for a US place on this
> same API key, and **nothing** for Indian places — tested on the Taj Mahal Palace
> Mumbai (33,646 ratings) and Apollo Hospital Chennai (55,967 ratings), so it is
> not a review-volume threshold. They are valid field names, which is easy to
> mistake for a typo: a nonsense field name returns 400, these return 200 with an
> empty body. **Paying more will not enable them for India.**
>
> An LLM pass over the stored `prospect_review` rows is the upgrade path if richer
> prose is wanted. The data is already there; it needs an `ANTHROPIC_API_KEY`,
> which is not in `.env.local`.

### Sourcing scripts

Run these **one at a time**. Running two concurrently trips Supabase's Management
API rate limit and both fail with 429s mid-run.

| Script | Purpose |
|---|---|
| `scripts/source-prospects.mjs` | The Places sweep. `--pincode`, `--kind`, `--dry-run`, `--photos` |
| `scripts/fetch-photo-uris.mjs` | Turns photo references into renderable URLs |
| `scripts/backfill-reviews.mjs` | Reviews for prospects sourced before the field mask included them |
| `scripts/enrich-location.mjs` | `addressDescriptor`, amenity flags, prose hours |

Always `--dry-run` first. Google Maps Platform gives **$200/month free credit per
Cloud project**; total spend so far is ~$4.45 of list price and **$0 billed**.
Report requests made and headroom, not list price — quoting list price makes a
routine sweep look expensive.

`prospect.place_id` is UNIQUE, which makes every sweep idempotent: re-running a
pincode updates rather than duplicates, and deliberately does **not** overwrite
ops-owned columns (`status`, `priority`, `notes`, `assigned_to`).

---

## 4. Stage 2 — Onboarding (suppliers)

The pre-existing pipeline from migration `0001`. Largely untouched by later work.

| Table | Rows | What it is |
|---|---|---|
| `suppliers` | 85 | The spine. 9-stage state machine both internal portals read |
| `documents` | 0 | Compliance docs per supplier |
| `commercial_terms` | 0 | Negotiated rates |
| `activity_log` | 0 | Audit trail per supplier |
| `facilities`, `sessions`, `bookings`, `settlements`, `compliance_issues` | 0 | Post-go-live operations |
| `vendor_users`, `ops_users` | 0 | Mock auth lookup tables |
| `vendor_draft` | 0 | One JSONB blob per in-progress onboarding form |

`supplier_stage`: `Submitted → Awaiting verification → Verification passed →
Documents under review ⇄ Missing document → Ready for rate discussion →
Commercial terms → Live` (or `Rejected` at any point).

**`vendor_draft` is the interesting one.** A vendor fills one form over several
sessions and submits one blob; the database wants nine normalised tables.
`vendor_draft.data` holds the half-finished form as JSONB with **no validation**,
so a partial form can always be saved. `publish_vendor_draft(uuid)` then explodes
it into `provider` + `center` + `catalogue` + `variant` + `field_value` in a single
transaction — either the whole vendor lands or none of it. It fails loudly on
anything missing, because a silent partial publish is far worse than a rejected
form.

The same table serves both the vendor portal and ops entering on a vendor's
behalf; only `created_by_role` differs.

---

## 5. Stage 3 — The catalogue

What we actually sell. This is the part the storefront reads.

| Table | Rows | What it is |
|---|---|---|
| `taxonomy` | 50 | Two-level shelf: 12 categories (level 1) + benefits (level 2) |
| `provider` | 187 | The **account** — one row per company |
| `center` | 347 | The **branch** — a physical location |
| `catalogue` | 158 | The **service** — one row per service × provider |
| `variant` | 457 | **How you buy it** — monthly vs annual, drop-in vs 10-pack |
| `center_service` | 786 | Which centers offer which service |
| `occurrence` | 28,472 | One **dated** bookable instance with finite seats |
| `schedule` | 9 | A **recurring weekly** pattern |
| `field_definition` | 75 | Per-vendor-type form fields |
| `field_value` | 618 | The answers |

### The four levels, and why each exists

**`provider` is the account, `center` is the branch.** cult.fit is one provider
row; cult.fit Kalyani Nagar is one center row. A single gym in a chain is not a
company, so it cannot live on `provider`; and it serves many services, so it
cannot live on `catalogue`. A membership sold at 40 branches is **one** catalogue
row plus 40 `center_service` rows — never 40 catalogue rows.

**Price lives on `variant`, never on `catalogue`.** This is what makes "what
discount do I get on Claude annual vs monthly" answerable: two variant rows on one
service, rather than two catalogue rows duplicating every tag and inclusion.
`variant.quantity` is how many units the price buys (12 months, 10 sessions), so
`price / quantity` is the comparable per-unit figure.

**Nothing client-specific belongs in these tables.** Band caps, wallets, co-pay
splits and eligibility rules are per-employer policy and live in a configuration
layer. The catalogue is written once and shared by every employer. The moment a
band cap enters it, onboarding the second client means editing rows the first
depends on.

### `schedule` vs `occurrence` — two different booking shapes

| | `schedule` | `occurrence` |
|---|---|---|
| Shape | Recurring weekly template | One dated instance |
| Key columns | `days smallint[]`, `starts_at` | `starts_on`, `ends_on`, `seats` |
| Example | "Yoga every Mon/Wed/Fri 07:00" | "Detox retreat, 14–16 Mar, 12 of 20 left" |
| Ends? | Open-ended | Sells out |

`occurrence.seats_left` is a **generated** column (`seats - seats_taken`) — never
compute it in a caller. Read **`occurrence_open`** for what is actually bookable:
it filters to live, not-yet-started, not-full, inside the booking window, and
resolves price with `price_override` beating the default variant.

`occurrence` is the thing *on sale*, **not** a reservation. An employee booking
belongs in the order layer and should increment `seats_taken`.

### The field registry — per-vendor-type forms without migrations

A gym is asked about equipment and activities; a daycare about staff ratios and
licences. Rather than a form per vendor type in code, `field_definition` holds one
row per field per applies-to key:

- `applies_to` matches a **center kind** (`'gym'`) or a **benefit id**
  (`'SUB-DIA'`), or is null for a global default. **Most specific wins.**
- `requirement` has **four** values: `mandatory` · `recommended` · `optional` ·
  `not_applicable`.

The fourth matters. `not_applicable` is what a required/optional boolean cannot
express: `staff_ratio` on a gym is *meaningless*, not merely empty, so the form
must not render it at all. `recommended` exists so ops can save partial work —
without it everything becomes mandatory and the draft flow breaks.

Call `form_fields('center', 'gym')` to get the resolved form. Adding a vendor type
is inserts, not a migration.

`center_guard_activation` blocks `status = 'live'` while any mandatory field is
blank; `center_missing_fields` says which.

### `listing` — the storefront read path

A **materialized view**: one pre-joined, indexed row per live service, so the
storefront reads one relation instead of a 7-way join.

- **It is stale until `refresh_listing()` runs.** Call it after any publish or
  catalogue change. Symptom of forgetting: the storefront shows old prices or
  misses new products.
- It deliberately **omits `vendor_cost` and `commission_pct`** so a margin can
  never leak through a careless `select *`.
- It has a unique index on `service_id`, which is what allows
  `REFRESH MATERIALIZED VIEW CONCURRENTLY` to run without blocking readers.
- **RLS does not apply to materialized views.** `listing` is readable by anon
  because of the grant, not a policy. Anything sensitive must stay out of it.

---

## 6. Stage 4 — The storefront

| Table | Rows | What it is |
|---|---|---|
| `customer` | 1 | The employee buying a benefit. Identified by **mobile** (OTP sign-in) |
| `storefront_order` | 6 | One purchase |

`workperks-storefront/` (React 19 + TS + Vite + Tailwind v4, port **3004**) has
**no server**. It reads Supabase directly with the publishable key and writes
through one RPC. `npm run dev`; env in its own `.env.local`
(`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). Its README covers the
journeys and known gaps.

> `forms/storefront.html` is an older single-file prototype that runs offline off
> an embedded data snapshot. It is **not** the live app. Same for the other files
> in `forms/` — they are superseded by the three real apps.

The storefront's own migrations (applied, beyond the numbered files in
`supabase/migrations/`) include: `storefront_orders_customers_and_provider_link`,
`place_storefront_order_rpc`, `rpc_returns_order_row_no_table_read`,
`public_read_policies_for_storefront`, `link_provider_to_supplier_account`,
`seed_onboarded_vendors_from_prospects` plus slot generators and three
variant-rename migrations. **These are not in the migrations directory** — another
reason to read the database rather than the files.

**Reads** (paged in 1,000-row batches via `.range()`):

| Source | Why |
|---|---|
| `listing` | The primary read. Already denormalised, so the base tables are deliberately **not** re-joined |
| `variant` | All pricing options for the product page |
| `center` (live) + `center_service` | Locations and the service↔location link |
| `occurrence` (live, `starts_on >= today`) | Dated bookable slots |
| `taxonomy` | Categories and benefits |

`schedule` has a read policy but is **unused** by the storefront. It is empty, and
it is the right home for real class timetables and doctor rosters — the storefront
currently synthesises slots into `occurrence` instead.

**Writes** — exactly one path:

```
place_storefront_order(
  p_catalogue_id, p_journey, p_mobile, p_name, p_company,
  p_variant_name, p_occurrence_id, p_center_id,
  p_quantity, p_starts_on, p_details
) → (order_id, total_price, variant_name, scheduled_on, scheduled_at)
```

This is the **only** `SECURITY DEFINER` function in the schema, and correctly so:
it must insert into `storefront_order` and upsert `customer`, neither of which
anon can write directly. All pricing is resolved server-side inside the function
— a browser never sends a price.

`storefront_order.customer_id` is nullable and currently null: sign-in is not yet
backed by a real session, so `customer_mobile` records who transacted. Treat
`customer_mobile` as the identity until auth lands.

Employee sign-in is mobile + OTP but **frontend-only** — any 6 digits, session in
`localStorage`. The three backend seams are isolated in `src/lib/auth.tsx`.

### `storefront_order` is not `bookings`

Both model "somebody booked something", and they are not interchangeable:

| | `bookings` (from `0001`) | `storefront_order` |
|---|---|---|
| `supplier_id` | **NOT NULL**, FK to `suppliers` | absent |
| Points at | `sessions` (a vendor's class) | `catalogue` / `variant` / `occurrence` |
| Models | a vendor's class register | an employee's purchase |

`bookings.supplier_id` being NOT NULL is the blocker: a storefront purchase points
at a *catalogue service*, and the provider may have no supplier record at all. Do
not try to reuse it.

### Two derived models the storefront layers on top

Neither is a database concept — both are computed in `src/lib/`:

- **`Frequency`** — `routine | cyclical | life | company`. How often a benefit is
  bought, keyed off the purchase trigger rather than `variant.period`.
- **`Journey`** — `slot | subscribe | order | brief | enrol | hr`, derived from
  `catalogue.action`. Decides which purchase sheet renders. Note the guard: a
  slot-shaped listing with **no** `occurrence` rows falls back rather than showing
  an empty picker.

`order_journey` and `order_status` enums exist in the database to match.

---

## 7. RLS — what is actually enforced

Every table has RLS **enabled**. Only eight have **policies**; the rest are
therefore readable by nobody except the service role, which is the intended
posture for internal data.

| Relation | Policy | Visible to anon |
|---|---|---|
| `taxonomy` | `true` | all rows |
| `provider` | `status = 'live'` | live only |
| `center` | `status = 'live'` | live only |
| `catalogue` | `status = 'live'` | live only |
| `variant` | parent catalogue is live | via EXISTS |
| `center_service` | parent catalogue is live | via EXISTS |
| `occurrence` | `status = 'live'` | live only |
| `schedule` | `active` | active only |

All are **SELECT-only**. There is no anon INSERT/UPDATE/DELETE policy anywhere —
the storefront's only write is the `SECURITY DEFINER` RPC.

An `rls_auto_enable` event trigger enables RLS on newly created tables
automatically, so a new table is closed by default rather than open.

### Two things to fix

1. **Five mutating functions are executable by anyone holding the publishable
   key — including PUBLIC.**

   `convert_prospect`, `publish_vendor_draft`, `rescore_all`, `refresh_listing`
   and `refresh_review_summaries` all carry a **PUBLIC** grant. In `pg_proc.proacl`
   this is the leading bare `=X/postgres` entry:

   ```
   convert_prospect        {=X/postgres, postgres=X/…, anon=X/…, authenticated=X/…, service_role=X/…}
                            ^^^^^^^^^^^^ PUBLIC
   place_storefront_order  {postgres=X/…, anon=X/…, authenticated=X/…, service_role=X/…}
                            ^ no PUBLIC entry — correctly tighter
   ```

   This is **not theoretical**. Verified from a plain `curl` with only the
   publishable key: `refresh_listing` returned `204` and `rescore_all` returned
   `200` with a row count. Both actually ran.

   None of the five is `SECURITY DEFINER`, so RLS still limits what they can
   *touch* — but `convert_prospect` and `publish_vendor_draft` mutate, and none
   should be reachable from a browser.

   **Revoking from `anon, authenticated` alone does not close it** — execute
   survives via the PUBLIC default grant, so the revoke appears applied but isn't.
   You must include `PUBLIC`:

   ```sql
   revoke execute on function convert_prospect(uuid, text)
     from anon, authenticated, public;
   revoke execute on function publish_vendor_draft(uuid)
     from anon, authenticated, public;
   revoke execute on function rescore_all()
     from anon, authenticated, public;
   revoke execute on function refresh_listing()
     from anon, authenticated, public;
   revoke execute on function refresh_review_summaries()
     from anon, authenticated, public;
   ```

   Safe to run: the storefront calls **only** `place_storefront_order` from the
   browser (the other five appear solely in its generated `database.types.ts`,
   never in application code), and both internal apps use the service role, which
   is unaffected.

   **Status: documented, deliberately not applied.** The decision to leave grants
   unchanged for now was the user's, in both this session and the storefront's.
   Treat as open.
2. **`spatial_ref_sys`** (PostGIS, 8,500 rows) has RLS disabled. Harmless
   reference data, but it shows up in Supabase's advisor as a critical finding.

---

## 8. Views and functions worth knowing

**Ops console (prospects):**
`prospect_list` (the list endpoint reads this) · `prospect_queue` · `prospect_stats`
· `prospect_facet_values` · `prospect_funnel` · `prospect_review_digest` ·
`prospect_possible_duplicates` · `scoring_contribution`

**Catalogue / ops:**
`center_directory` (carries PostGIS `geo`) · `center_missing_fields` ·
`center_maps_pending` · `occurrence_open`

**Key functions:**

| Function | Use |
|---|---|
| `refresh_listing()` | After any catalogue change. Storefront is stale until this runs |
| `convert_prospect(uuid, text)` | prospect → suppliers handoff |
| `publish_vendor_draft(uuid)` | JSONB form → normalised catalogue tables |
| `place_storefront_order(...)` | The storefront's only write |
| `rescore_all()` | After editing `scoring_weight` |
| `refresh_review_summaries()` | After new reviews land |
| `form_fields(scope, applies_to)` | Resolved form for a vendor type |
| `parse_maps_url(text)` | Extracts lat/lng from a pasted Google Maps link |

---

## 9. Gotchas

Ordered by how much time each will cost you.

1. **`listing` is a materialized view and NOTHING refreshes it automatically.**
   Stale until `refresh_listing()` (or `REFRESH MATERIALIZED VIEW listing`). This
   is the single most common cause of "the storefront doesn't show my change", and
   it has already caused one live bug: variants were renamed in the base table
   while the storefront kept serving the old names — base said "Consultation",
   the matview said "Single". **Any write to `catalogue`, `variant`, `provider` or
   `taxonomy` needs a refresh.** It is currently manual and easy to forget.

   If you build a trigger or scheduled refresh, use `CONCURRENTLY`:

   ```sql
   refresh materialized view concurrently listing;   -- what refresh_listing() does
   ```

   `CONCURRENTLY` requires a UNIQUE index on the matview, and one **already
   exists** — `listing_pk_idx` on `service_id`. Without `CONCURRENTLY` the refresh
   takes an `AccessExclusiveLock` and storefront reads **block** for its duration
   (brief at 158 rows, but a hard block, not a slowdown).

2. **PostgREST caps responses at 1,000 rows** regardless of `.limit()`. This bit
   this project twice — the ops console reported "1,000 total" against a real
   2,266, and the list itself was silently truncated. Use `{ count: 'exact' }`
   plus `.range()` for paging, or aggregate in the database. The storefront pages
   in 1,000-row batches for the same reason.

3. **Never `select('*')` from `prospect`.** `places_raw` holds the full Google API
   response — ~7KB per row, 6.6MB across the table. Selecting it took one endpoint
   from **12.6s to ~1s** when removed. Name your columns, or read `prospect_list`.

4. **`suppliers` queries must filter `submitted_at IS NOT NULL`.** Filtering on
   `stage` alone drops empty drafts into the review queue as real applications.

5. **`prospect.city` is Google's value, not ours** — "Hinjawadi", "kharadi", even
   Devanagari "पुणे". Filtering on it under-counts. Use `prospect_list.target_city`,
   derived from `pincode_target`, which is the city we actually searched.

6. **Delete order matters.** A `converted` prospect has a CHECK requiring
   `converted_supplier_id`; the FK is `SET NULL`. Deleting the supplier first
   fails. Delete the prospect first. Similarly `catalogue.provider_id` is
   `RESTRICT` — a provider with live services cannot be deleted.

7. **`seats_left` is generated.** Update `seats_taken`, never `seats_left`.

8. **Google's photo URLs are documented to expire in ~1 hour — but observably do
   not.** URIs fetched 2026-08-11 still returned HTTP 200 with real JPEG bytes when
   tested **145 hours (6 days) later**. Migration `0011`'s comment repeats Google's
   one-hour figure; treat that as the contract, not the behaviour.

   Design for the contract anyway. `photo_name` is the durable handle and is
   present on **all 4,742** photo rows (vs 2,749 with a URI), so re-minting via
   `fetch-photo-uris.mjs --refresh` is always possible. `provider.image_url` is a
   cache of `provider.image_name`; if an image 404s, re-mint rather than treating
   the row as photo-less. UI should hide a dead image, not show a broken one.

9. **Run sourcing scripts one at a time.** Two concurrently trips the Management
   API rate limit; both fail with 429s partway, leaving half-swept pincodes.

10. **Migration numbering has a collision:** both `0013_reviews.sql` and
    `0013_workspace_retreats.sql` exist. The migration files have also drifted from
    the live database — several views were rebuilt in place. **Read the database,
    not the files.** In particular, a view created before a column existed will
    silently omit it: `prospect_list` had to be rebuilt twice for exactly this.

11. **The `city` enum (`Pune | Bangalore | Mumbai | Hyderabad`) is from `0001` and
    is nearly obsolete.** `center.city` is free text; `pincode_target.city` is the
    authoritative list and covers Delhi NCR and Chennai too. Do not add new cities
    to the enum.

12. **`catalogue` has no `tags` column.** Tags live in four separate columns —
    `tag_literal`, `tag_synonym`, `tag_intent`, `tag_need` — and are concatenated
    into a single `tags` array *only* inside the `listing` view. Reading
    `catalogue.tags` returns undefined.

13. **`center.opens_at` / `closes_at` is one span copied from
    `hours_raw.periods[0]`, which is SUNDAY for most Google records** (verified:
    `periods[0].open.day = 0` across the sample). Generating slots from it loses
    most of a vendor's week — one gym looked like 07:00–12:00 when it actually
    runs Mon–Sat 06:00–22:00. For real per-day hours use
    `prospect.hours_raw.periods` (all seven periods) or `prospect.hours_text`
    (Google's prose, e.g. "Monday: 6:00 AM – 10:00 PM").

14. **`provider.supplier_id` is populated for only 64 of 187 providers.**
    Onboarding writes `suppliers`; the storefront reads `provider`; for a long time
    nothing joined them — meaning a vendor could be live on the storefront with its
    bank details and signed agreement sitting in a table nobody checked. The 64
    seeded vendors are now linked; the other 123 are older seed data with no
    supplier record at all. **Any new onboarding must write both and link them.**

---

## 10. Current data state

| | |
|---|---|
| Prospects | 2,266 sourced · 492 parked `out_of_scope` |
| Reviews | 5,899 across 1,244 prospects |
| Photos | 4,742 references, ~904 with live URLs |
| Pincodes | 46 configured, 12 swept — **all Pune** |
| Catalogue | 12 categories · 187 providers · 347 centers · 158 services · 457 variants |
| Occurrences | 28,472 dated slots |
| `listing` | 158 rows (one per live service) |
| Suppliers | 85 |
| Orders | 6 test orders, 1 customer |
| **Prospects converted to suppliers** | **64** (all seeded, not from real calls) |

### The 64 "conversions" are seed data, and thinner than they look

They came from `seed_onboarded_vendors_from_prospects`, which wrote the rows
directly. Verified against the database:

| Check | Result |
|---|---|
| `vendor_draft` rows | **0** |
| `vendor_draft` published | **0** |
| `prospect_activity` where `action = 'converted'` | **0** |
| `commercial_terms` | 21 (written directly, nothing negotiated) |
| `documents` | 63 (written directly, nothing verified) |

`prospect_activity` having zero `converted` events proves **`convert_prospect()`
was never actually called** — the trigger that logs a status change did not fire,
because the status was set by the seed. And with `vendor_draft` empty,
`publish_vendor_draft()` has never run either.

So: the *catalogue* path (provider → center → catalogue → variant → listing) holds
real, queryable data. The **onboarding machinery is entirely unexercised** — both
handoff functions have zero real invocations.

> **Every GSTIN in the database is synthetic.** They exist only to satisfy the
> `provider_gstin_when_contracted` CHECK. Never treat a seeded provider as a
> contracted vendor, and never build or test GSTIN validation against this data.
>
> Two cohorts differ in quality, which matters if you write a validator:
>
> | Cohort | Providers | Well-formed | Note |
> |---|---|---|---|
> | Seeded + supplier-linked | 64 | **64** | Corrected to genuine 15-char shape, e.g. `27ABXXC8048J1ZC` |
> | Older seed, unlinked | 123 | 11 | **112 are malformed** — right length, wrong pattern |
>
> The 112 are all 15 characters but fail
> `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$` because they were built from
> provider ids rather than the real format (in `0008_marketplace_seed.sql`). One
> `suppliers.gstin_number` is likewise malformed. So a length check passes on
> everything and tells you nothing — **validate against the pattern, never length**,
> and expect most rows to fail.
>
> **Those 112 are not inert demo rows.** Measured:
>
> | | |
> |---|---|
> | Malformed-GSTIN providers | 112 |
> | …of which `status = 'live'` | **112** |
> | Listings they back | **136 of 158** (86% of the catalogue) |
> | Bookable slots behind those listings | **19,379 of 28,472** |
>
> So the accurate statement is not "some demo providers have bad GSTINs" — it is
> **most of what the storefront currently sells is backed by a provider whose GSTIN
> would fail validation.** Anyone who later adds a verification gate on
> `provider.status = 'live'` should expect ~86% of the catalogue to disappear. That
> is an expected consequence of the seed data, not a regression.

Sourcing covers Pune only. The other five cities (Mumbai, Bengaluru, Chennai,
Delhi NCR, Hyderabad) have pincode targets defined but unswept — 34 pincodes,
roughly $6 of list-price API calls, inside the free credit.

### Known data quality issues

- **Retreats are mostly day spas.** The 126 `retreat` leads are city wellness
  studios; real residential retreat centres sit outside city pincodes (Mulshi,
  Lonavala, Kamshet) and need their own targets.
- **Eldercare is the weakest category** — 86 phone numbers out of 123 leads, lowest
  average score. Home-nursing agencies often have no public number, so a Places
  sweep may be the wrong channel for it.
- **Prices in the seeded catalogue are indicative placeholders**, derived from
  per-benefit bands. Provider and product *names* are real; the numbers are not.
- **112 of 187 provider GSTINs are malformed** (see §10 above). All are 15
  characters, so a length check will not catch them.
- **48 live centers are missing mandatory fields**, including childcare licence
  numbers, first-aid staffing and NABL accreditation. All are storefront-seeded
  (`SEED-%`). Deliberately left as an honest gap rather than backfilled with
  invented compliance values — see §11.
- **Google review samples skew positive.** Places returns its five "most relevant"
  reviews, so a positive/negative split describes the *sample*, not the full review
  base. `rating` and `rating_count` remain the honest aggregate. The UI says so.

---

## 11. Two provider populations — joined by delivery, not by sale

This is the single most surprising thing in the database, and it invalidates the
obvious assumption that sourcing feeds the storefront.

| | Converted from prospects | Older seed |
|---|---|---|
| Providers | **64** | **123** |
| `catalogue` rows (what they SELL) | **0** | 158 |
| Rows in `listing` | **0** | **158** |
| Centers | 64 | 283 |
| `occurrence` slots on their centers | **28,472** | **0** |
| Prospect lineage (photos, ratings, reviews) | yes | **none** |
| Name overlap between the two sets | **0 exact matches** | |

Read it as two sentences:

- The **64 converted vendors** have provider rows, centers, supplier accounts,
  Google ratings, photos and reviews — and **nothing to sell**. No catalogue row,
  so they never appear in `listing`. **But every one of the 28,472 slots is on
  their centers.**
- The **123 older-seed providers** are the entire sellable catalogue — all 158
  listings — and have **no prospect lineage at all**, so no rating, no photo, no
  reviews.

### They are joined by `center_service`, not by `provider_id`

The two cohorts look disjoint only if you follow the *selling* provider. Follow
delivery instead and they connect through an existing FK:

```
catalogue          ← the older-seed provider SELLS this
  └── center_service
        └── center           ← a converted vendor's centre DELIVERS it
              └── occurrence ← all 28,472 slots live here
```

Concretely: *Full-body health panel* is sold by **Healthians** (older seed, no
lineage) and delivered at a converted vendor's diagnostic centre that has a 4.8
rating and a photo. A `provider_id` join finds no lineage because the **seller**
has none; the **deliverer** has all of it.

**This reaches 57 of 158 listings today** — verified — with no fuzzy matching and
no data decision required.

**Consequence:** `provider.image_url` / `rating` etc. are populated for the 64
(verified: 40 photos, 64 ratings, 89,631 reviews), and `listing` carries them, but
via the *seller* path every one of the 158 listings is still null. A
delivering-centre fallback would light up 57.

### Status: built. 57 listings now carry a real photo and rating.

Applied in `listing_prefers_delivering_centre_with_photo`. `listing` resolves in
three steps, and reports which one won:

```
image_url = COALESCE(catalogue.image_url,       -- explicit override
                     selling_provider.image_url, -- 0 rows today
                     delivering_centre.image_url) -- 57 rows
```

- `image_source` / `rating_source` say `service`, `provider` or
  `delivering_centre`, so the UI can caption honestly.
- `image_centre_name` names the centre the photo actually depicts.
- `image_attribution` travels through the **same** branch as the photo — verified:
  0 listings have a photo without its matching attribution.
- Tie-break is `(image_url is not null) desc, rating_count desc, center_id`.
  Ordering by review count alone picked a photo-less flagship in **28 of 57**
  cases, throwing away an image we had. `center_id` last makes the pick stable
  across refreshes.

Verified live: 57 photos, 57 attributions, 57 ratings; a sampled URL returned a
64KB JPEG.

> **Caveat the UI must handle: photos are reused across sellers.** One centre
> backs many listings, because several sellers deliver through the same place:
>
> | Centre in the photo | Listings | Distinct sellers |
> |---|---|---|
> | Vijaya PH Diagnostic Centre | 14 | 8 |
> | New India Packers And Movers | 13 | 9 |
> | Sky Fitness & Wellness | 6 | 6 |
>
> So *Annual health check-up* from Thyrocare, Redcliffe, Bajaj Health and
> Metropolis all show the same diagnostic centre's storefront and its 4.8 rating.
> That is factually defensible — they are all delivered there — but it will look
> like a bug on a category page where four cards share one image. Caption it with
> `image_centre_name` ("at Vijaya PH Diagnostic Centre") so the reuse reads as
> information rather than an error.

### The two blockers that had to be cleared first

**1. The clinic mapping was wrong — now fixed.** `center_service` mapped
clinic-kind centres to both `SUB-DOC` and `SUB-DEN` without distinguishing dental
from general practice, so a delivering-centre photo could show a dental practice
for a psychiatry listing with that dentist's rating attached.

The real scope was **much narrower than first reported**, and worth recording
because the first description would have led to deleting correct data:

| Claimed | Actual |
|---|---|
| 32 doctor services on dental clinics | **0 — none existed** |
| 32 dental services on general clinics | **8 real mismatches** |

The 8 were two general clinics (`Dr Surbhi Bhatia`, `Glitter`) linked to dental
treatment. Deleted.

**Lenskart on "Eye test" was NOT a mismatch** and was deliberately kept: the
benefit is `SUB-DEN` = "Dental **& eye** care", so an optician delivering an eye
test is correct. Any future cleanup of this mapping must exclude eye services, or
it will delete 6 valid links. Verified after the fix: 0 bad links, 6 eye links
intact, all 4 dental services still deliverable.

**2. The delivering centre is not unique — resolved by the tie-break above.**
Every one of the 57 listings has **2–8 photo-bearing candidate centres** (26 have
8), so "the delivering centre's photo" was not a single value and would have
shuffled on every `refresh_listing()`.

**3. Attribution must follow the photo through whichever branch wins.** If the
image comes from the delivering centre, `image_attribution` must be that centre's.
Mispairing them misattributes a real business's photograph, which Google's terms
forbid and which is dishonest regardless.

The plumbing is proven, not assumed: temporarily setting a photo and rating on one
*selling* provider (`PRV-CULT`) and refreshing propagated both to all three of its
listings. Probe reverted.

**Closing the loop fully still needs a data decision** — but only for the
remaining 101 listings. The 57 reachable through delivery do not wait on it.
Three options, in rough order of honesty:

1. **Give the 64 converted vendors catalogue rows.** They are the ones with real
   sourced data and supplier accounts. This is the intended shape of the system —
   sourcing → onboarding → catalogue — and nothing implements the last hop.
2. **Match the 123 selling providers back to prospects.** Not currently possible:
   **zero** exact name matches between the two sets. Would need fuzzy matching or
   a re-sweep, and would be inventing lineage that does not exist.
3. **Re-seed the demo catalogue from converted vendors** rather than the older
   marketplace seed, retiring the 123.

Nothing here was chosen. Note that option 2 is the tempting one and the worst:
attaching a Google rating to a provider you *guessed* is the same business is
fabricated data of the kind §12 warns about.

---

## 12. The open structural gap: nothing gates going live on verification

The malformed GSTINs above are a visible symptom. The underlying defect is that
**`provider.status = 'live'` is not gated on any verification at all.**

Measured across all 187 live providers:

| Check | Live providers passing |
|---|---|
| `status = 'live'` | 187 / 187 |
| Has a linked supplier account | 64 |
| `suppliers.agreement_accepted` | 64 |
| `suppliers.stage = 'Live'` | 64 |
| `suppliers.bank_account_confirmed` | **0** |
| `suppliers.pan_verified` | **0** |
| `suppliers.gstin_active` | **0** |

Read the bottom three rows carefully: **not one live provider has a confirmed bank
account, a verified PAN, or an active GSTIN** — and 64 of them are nonetheless at
supplier stage `Live` with an agreement accepted. A provider can be live, back 136
listings, and hold 19,379 bookable slots with none of that checked.

This is partly an artefact of seed data (nothing ran the real verification steps),
but the absence of a *constraint* is real: no trigger, CHECK, or application rule
prevents it. Contrast `center_guard_activation`, which does block a center going
live with mandatory fields blank — the equivalent guard for `provider` does not
exist.

**Where the fix belongs:** onboarding owns the `status` transition, so the gate
belongs on this side of the boundary, not in the storefront. The shape would be a
trigger on `provider` mirroring `center_guard_activation`, whose source is worth
reading first:

```sql
-- center_guard_activation, the precedent
if new.status = 'live' and coalesce(old.status::text,'') <> 'live' then
  select array_agg(label order by label) into missing
    from center_missing_fields
   where center_id = new.id and requirement = 'mandatory';
  if missing is not null then
    raise exception 'center % cannot go live — missing: %', new.id, ...;
  end if;
end if;
```

Three properties of that design, all verified against the live trigger:

1. **It gates the transition, not the state.** The `old.status <> 'live'` test
   means rows already sitting at `live` are never re-checked. **A provider guard
   shaped the same way would not invalidate the 123 unlinked providers on the day
   it lands** — they stay live untouched, because they never transition again. It
   only bites the next activation.

   This means the guard **can ship before** the data cleanup. The fix/retire/
   grandfather decision is still worth making, but it is not a prerequisite. Given
   that nothing currently stops an unverified vendor going live, shipping the guard
   early has real value.

2. **Requirements come from a view, not hardcoded checks** —
   `center_missing_fields` filtered to `requirement = 'mandatory'`. A provider
   equivalent should follow suit: a `provider_missing_fields` view over the
   supplier link, so the requirement list stays data rather than code.

3. **It is `BEFORE UPDATE OF status` only — so `INSERT ... status = 'live'`
   bypasses it entirely.** Demonstrated by execution, not inferred:

   ```sql
   -- an incomplete gym, inserted straight at live
   insert into center (id, provider_id, kind, name, status, ...)
   values ('TMP-GUARD-TEST', 'SEED-GYM-01', 'gym', 'probe', 'live', ...);
   -- SUCCEEDS

   -- the SAME row, draft -> live
   update center set status='draft' where id='TMP-GUARD-TEST';
   update center set status='live'  where id='TMP-GUARD-TEST';
   -- ERROR: center TMP-GUARD-TEST cannot go live —
   --        missing: Activities offered, Equipment available
   ```

   Identical row, identical target state, opposite outcomes. The guard works
   *well* when it fires — it names the row and lists the missing fields — which is
   what makes the coverage hole the whole story. (Probe row deleted; 0 remaining.)

   **This already produced real data, and recently.** `center_missing_fields`
   shows **48 centers missing 120 mandatory field values between them, all at
   `status='live'`** — they cannot have been activated by update, because update
   refuses exactly that. They were inserted straight in.

   All 48 are `SEED-%` ids from the **storefront's**
   `seed_onboarded_vendors_from_prospects` migration, not the older marketplace
   seed. Verified: those 64 seeded centers hold **zero** `field_value` rows between
   them, while the other 283 centers hold 618 — and **no non-seed center fails the
   check at all**. So this is not a legacy artefact. The bypass silently admitted
   48 rows during active development, by an author who had just finished
   documenting the guard. That is the strongest argument for INSERT coverage: the
   123 unlinked providers are at least old, whereas these are last week's.

   **What is missing matters more than the count.** Several are compliance and
   safety claims, on real named businesses:

   | Missing field | Centres | Kind |
   |---|---|---|
   | Childcare licence number | 8 | daycare |
   | First-aid certified staff on site | 8 | daycare |
   | Staff to child ratio | 8 | daycare |
   | Minimum / maximum age accepted | 16 | daycare |
   | NABL accredited | 8 | lab |
   | Home sample collection | 8 | lab |
   | Activities offered / Equipment available | 24 | gym, studio |
   | Coverage area / Trucks in fleet / Packing material | 24 | mover |
   | Meals provided | 8 | daycare |
   | Wheelchair accessible | 8 | clinic |

   > **Deliberately not backfilled.** These are real businesses sourced from Google
   > Places. Generating values that satisfy the CHECK — inventing a childcare
   > licence number, or asserting NABL accreditation for an actual lab — would be
   > fabricated compliance data, which is worse than an honest gap. They were also
   > not taken offline, because that would delete the booking demo over a
   > data-quality issue. The gap is recorded here and in the storefront README
   > instead. **Do not "fix" these by generating plausible values.**

   A provider guard should therefore cover `INSERT OR UPDATE`. Convenient detail:
   on INSERT the `OF status` clause is ignored and the trigger fires for every
   insert, so the function must tolerate a null `old` — and
   `coalesce(old.status::text,'')` already does, returning `''` which compares
   unequal to `'live'` and lets the check run. So mirroring the center function as
   `BEFORE INSERT OR UPDATE OF status` works with **no change to the function
   body**.

Two caveats, so "the guard can ship first" is not read as "no risk":

- Grandfathering means the 123 stay live **and unverified**. The guard stops the
  bleeding; it does not treat the wound.
- A bulk `update provider set status = 'live'` over existing rows — a re-seed or
  repair script — would fire the guard on every row and abort the whole statement.
  That is correct behaviour, but it will look like a broken migration to whoever
  hits it.

**Until then, for anyone building on this:**

- Treat `provider.gstin` as untrusted across the board.
- Do **not** assume `status = 'live'` implies any verification whatsoever.
- Validate GSTIN against the pattern, never the length.

**Status: documented, deliberately not fixed.** Two separable decisions, and the
order matters less than it first appeared:

| Decision | Blocked by | Notes |
|---|---|---|
| Add the provider guard | nothing | Transition-only, so existing live rows are unaffected. Ship freely. |
| Give the **center** guard INSERT coverage | the seed scripts | **48 live centers already fail the mandatory check.** Any script that recreates them will start aborting. Check the seeds first. |
| Clean up the 112 malformed GSTINs | a product call | Fix, retire, or grandfather the 123 unlinked providers |

The middle row is the asymmetry worth noticing: the **provider** guard is new, so
nothing depends on its absence. The **center** guard already exists and its INSERT
hole is load-bearing for the current seed data — closing it is a bigger change than
opening the provider one.

Neither was applied here: adding a constraint that changes what the business can
do, and rewriting 112 rows of someone else's seed data, are both the user's calls
rather than silent repairs.

---

## 13. Credentials

`.env.local` at the repo root (gitignored) holds `SUPABASE_URL`,
`SUPABASE_PROJECT_REF`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`SUPABASE_ACCESS_TOKEN` and `GOOGLE_PLACES_API_KEY`.

**The Google Places key was pasted into a chat transcript and should be rotated.**

DDL is applied through the Supabase Management API
(`POST /v1/projects/<ref>/database/query`) — `psql` is not installed and the direct
database host does not resolve from here.
