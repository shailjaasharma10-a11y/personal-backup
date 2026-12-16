# Recognition — HR portal scaffold

A working front-end scaffold for the WorkPerks Rewards & Recognition HR portal,
built on [Carbon](https://github.com/carbon-design-system/carbon) v11
(`@carbon/react` 1.114). Mock data only — no back end.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

## What this is

The source specification (`../WorkPerks-RR-HR-Every-Part.html`) describes ten
components. Those ten are a content inventory, not a navigation — they mix
daily work surfaces, one-time configuration and reporting, and three pairs of
them own the same thing twice.

This scaffold implements the eight-destination structure that follows from
splitting them by **frequency** and **who opens them**:

| Destination | Cadence | Source components |
| --- | --- | --- |
| Home | Daily | 02 Dashboard |
| Approvals | Daily | 10 (queue) + 03 (routing) |
| Recognition | Weekly | 10 (bulk, nominations) + 03 (giving from) |
| Budgets | Weekly | 01 (budget by team), promoted out |
| People | On demand | **New** — see below |
| Payroll | Monthly | 08 (the file), split from its settings |
| Reports | Weekly | 09 Reports |
| Setup | Rarely | 01, 03–08 configuration, ordered |

### Three changes to the source structure

**Budgets is promoted out of configuration.** Allocation is a set-once act, but
a budget is operated continuously — top-ups, low balance, owners leaving, burn
against time elapsed. It does not belong as the sixth group inside a setup page.

**Payroll is separated from integrations.** The connection is configured once;
the monthly file is a deadline-driven task used by a different person. A finance
viewer needs the file without seeing the approvals queue.

**People is new.** It does not exist in the source document. Two of the three
weekly HR tickets described in the spec are person-specific, and the Adjustments
group — which the spec itself calls the riskiest thing in the product — has
nowhere to live. `src/routes/People.tsx` is that screen.

## Four structural rules

1. **One home per setting.** A setting is editable in exactly one place;
   everything else links to it. Two homes is how the instant limit ends up with
   two values.
2. **Reports owns every calculation.** Home and Budgets display figures. A tile
   that cannot be clicked through to its report does not belong on Home.
3. **`lock` and `us` fields never get navigation.** They render as a distinct
   non-interactive treatment (`src/components/LockedField.tsx`) so they stop
   reading as things HR might be able to change.
4. **Navigation is role-filtered, not permission-denied.** A finance viewer sees
   three items, not eight with five errors. See `src/shell/nav.ts`.

## Theming: Carbon's structure, the client's brand

The spec requires that every screen carries the client's branding and never
ours. Stock Carbon is unmistakably IBM, so the split is:

- **Carbon owns** layout, density, spacing rhythm, interaction, focus
  behaviour, contrast relationships and accessibility.
- **The tenant owns** colour and typeface.

Carbon v11 compiles every theme token to a CSS custom property
(`--cds-interactive`, `--cds-button-primary`, …), which makes the brand layer a
runtime concern rather than a build concern. `src/theme/tenants.ts` defines a
tenant as a set of token overrides; `applyTenant()` writes them onto `<html>`.
One bundle serves every client.

Nothing in the application hard-codes a brand colour. Use the **Client brand**
switcher at the top of any page to see the whole portal re-skin.

## What is built out, and what is not

Fully built: **Home**, **Approvals**, **Setup** (the *Approval thresholds &
caps* step), **Budgets**, **People**, **Payroll**.

Lighter: **Recognition** and **Reports** carry structure and real copy but not
full interaction. Reports deliberately draws no charts —
`@carbon/charts-react` is a separate dependency and a separate decision.

Three spec rules are enforced in the Approvals UI rather than described in it:

- Bulk approve works only over a **filtered** selection. Select-all does not
  appear until the queue is filtered.
- An award that cannot be approved (past the ₹15,000 tax line, recipient has
  left) is **not selectable** and cannot be swept into a bulk action.
- A rejection **without a reason is impossible** — the primary button stays
  disabled until one is written.

## Known setup notes

- `build.cssMinify` is set to `esbuild`. Vite 8's default lightningcss minifier
  cannot parse the CSS anchor-positioning rules (`@position-try`) that Carbon
  ships for its date picker.
- IBM Plex is loaded from Google Fonts in `index.html` rather than bundled via
  `@ibm/plex`, so a tenant can substitute its own family through
  `--wp-font-sans` without a rebuild. Self-host before production.
