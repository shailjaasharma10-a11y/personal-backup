# Ask — the HR assistant

Extracted from `ask-hr-assistant.md` on 9 September 2026. Three files, and how
they fit together.

| File | Runs where | What it is |
|---|---|---|
| `ask-hr-assistant.js` | Browser | Nine tools, the keyword router, `reduce()`, the composer, the policy index, the model client |
| `ask-hr-assistant.css` | Browser | Panel, chips, streaming answer, input |
| `ask-proxy.js` | Node | Holds the API key. Has no database, deliberately |

## Where the browser half already lives

`ask-hr-assistant.js` is **not standalone** — it expects thirty portal symbols
(`DB`, `POCK`, `credited`, `unallocated`, `fmtShort`, `el`, `go` and the rest)
that exist inside `Recognition-Flexi.html`. It is already inlined there and
running; these files are the extracted, editable copy.

Edit here, then paste back — or keep them in step deliberately. They are the
same code: a line-by-line comparison found only the export's header comment
differing.

## Running the model path

    cd ask-assistant
    npm install
    export ANTHROPIC_API_KEY=sk-ant-...
    node ask-proxy.js            # → http://localhost:5191

The browser probes `/health` once when the panel opens. If the proxy is
unreachable, has no key, or errors, the assistant falls back to its built-in
keyword router and keeps answering — same numbers, plainer wording. **No key is
needed to demo it.**

    ASK_PORT    default 5191
    ASK_MODEL   default claude-opus-4-8

`claude-opus-5` is the current model at the same price and is more capable;
`ASK_MODEL=claude-opus-5 node ask-proxy.js` switches without touching code. The
default is left as the document specifies.

## The boundary, checked rather than asserted

`reduce()` is nine lines and is the whole privacy design. Driving the live path
with a stubbed proxy and capturing what the browser actually posts back, one
question produces exactly this:

    {"kind":"count_people","count":4,"of":10,"noun":"people",
     "phrase":"have not placed all of their allowance","rows":4}

No name, no id, no rupee figure — while the four names render on screen from the
browser's own copy. Verified against all 13 employees in the fixture.

## One fix applied to the extraction

`publish` refused only when paired with "for me" / "do it" / "can you", so a bare
imperative — *"publish the plan"* — fell past the refusal and answered **"Ready
to publish"** instead of declining. That contradicts the document's own rule that
refusals are matched before any other routing.

It now refuses on the verb, the way `approve` already did, while readiness words
keep the check reachable:

| Asked | Now |
|---|---|
| publish the plan · publish it · go ahead and publish | refuses |
| are we ready to publish · what is blocking publish · can we publish | runs the check |

Applied to both this copy and `Recognition-Flexi.html`.

## Known limits

Carried over from the source document, unchanged:

- No memory between questions — "And in Kochi?" cannot work.
- Policy retrieval is tf-idf, not embeddings: it matches words, not meaning.
- Small cohorts identify. "One person in Kochi hasn't allocated" names them when
  Kochi has one person. No minimum cohort size yet.
- Text and markdown policy uploads only.
- Tests ask each question once. Once a model routes, a one-in-three fault passes
  two times in three.
- A failed model call demotes the model for **60 seconds**, then the next question
  probes again — it no longer latches for the life of the page. A refusal does not
  demote at all (the model answered; it declined), and a 401/403 demotes until
  reload, because a missing key will not appear while the page is open.
- CORS is open in the proxy. Lock it to your origin before production.
