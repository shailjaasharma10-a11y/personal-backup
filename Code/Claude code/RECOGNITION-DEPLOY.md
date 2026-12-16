# Putting the Recognition demo live

Everything that goes live is in this folder:

```
recognition-live/
├── index.html                       the whole app, one file
└── sample-recognition-policy.pdf    so HR can test the upload screen
```

No build step, no server, no npm. It is a static site.

---

## Deploy it (about five minutes, free)

1. Go to **https://app.netlify.com/drop**
2. Drag the whole `recognition-live` folder onto the page
3. You get an HTTPS URL straight away — send that to HR

To update later, drag the folder again onto the same site (Deploys → drag and drop).

**Alternatives, all equivalent:** Vercel (drag-drop), GitHub Pages (push the folder,
Settings → Pages), Cloudflare Pages, or any web server — just serve the folder.

### Should the URL be private?

The data is invented — Acme Corp, made-up employees, made-up money. Nothing real is
exposed, so a public URL is low risk. If you want it locked anyway, Netlify offers
password protection on paid plans; otherwise the URL is unguessable enough for a demo.

---

## Running it locally

```bash
node recognition-serve.js     # from the parent folder
# → http://localhost:4173
```

Opening `index.html` by double-clicking also works, except the sample-policy
download link, which needs a real server.

---

## What was changed from `Recognition-Demo1 (1).html`

Three things. Everything else is untouched.

**1. It remembers itself.** The original held all state in memory — every approval,
budget change and award vanished on refresh. State is now mirrored to `localStorage`
(key `recognition-demo-v1`) after every render and on tab close, and restored on load.

- Roughly 21 KB per browser. Nothing is sent anywhere.
- It is per-browser and per-machine. Two people do **not** share data.
- A **Reset demo** chip in the top bar puts everything back to day one, behind a
  confirm dialog.
- If a saved state ever fails to load it is discarded rather than left to break the
  app, and **`<url>?reset`** always forces a clean start.

**2. An "Upload your policy" screen** (Settings → Upload your policy). HR drops in a
recognition policy PDF; the text is extracted **in the browser** — no library, no
upload, no network — and the programme is pre-filled from it. See below.

**3. One CSS fix.** A global `select { width:100% }` rule was making the top bar's
"days left" dropdown 1164px wide, pushing Sign out, the avatar and everything after it
off the screen. Scoped `width:auto` onto that one control (line ~1640). The top bar
now fits on a normal monitor.

---

## The policy upload screen

Reads a PDF with no dependencies: it finds the content streams, inflates
FlateDecode ones via the browser's built-in `DecompressionStream`, pulls the text out
of the PDF text operators, then pattern-matches against it.

It looks for, and will find in the sample:

| What | Example line it reads |
|---|---|
| Award names and values | `Spot Award - INR 3,000` |
| Approval threshold | `Any award above INR 5,000 requires HR owner approval` |
| Manager limit | `Managers may grant up to 4 awards per quarter` |
| Company and department budgets | `The Engineering quarterly budget is INR 7,00,000` |
| Eligibility | `Employees are eligible after 6 months` |
| Nomination cadence | `Employee of the Month runs monthly` |
| Point value | `1 point equals INR 1` |
| Effective date | `Effective 1 April 2026` |

Every finding is shown with the sentence it came from, a confidence label, an editable
value and a tick box. **Nothing is applied until HR presses the button.** Applying
writes to the real data — the awards, budgets and rules screens all change, and it
lands in the record of changes.

Award names are matched loosely, so "Long Service Award" in a policy fills in the
"Long service" award already in the programme rather than creating a duplicate.

**Its limits, honestly:** a scanned or photographed policy has no text in it, and the
screen says so rather than pretending. Unusual PDF encodings may extract poorly. It
finds the patterns above and nothing else — anything it misses is listed under "What
we could not find".

---

## What is still not real

State is per-browser. HR's changes are invisible to anyone else, and she cannot send
someone a link to what she is looking at. That needs a backend — a database and real
accounts — and is a genuinely different size of job.

Per `Recognition-Sitemap.md`, of the 70 screens: 26 built, 10 partly built, 30
specified-only. The specified-only ones say "not built yet" rather than breaking.
Worth telling HR up front so she doesn't read them as bugs.
