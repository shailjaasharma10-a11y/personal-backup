# Ask — the HR assistant

The question box inside the WorkPerks HR portal. Extracted from
`Recognition-Flexi.html` on 2026-09-09.

An HR administrator types a question in ordinary English and gets one
sentence, the rows behind it, and a button to the screen where the work
gets done.

    Who hasn't allocated in Kochi?
    How much did Engineering use?
    Is a treadmill covered?
    Are we ready to publish?

## The four files

| File | What it is | Runs where |
|---|---|---|
| `ask-hr-assistant.js` | The assistant. Tools, router, reduction, composer, policy index, model client. 1,166 lines. | Browser |
| `ask-hr-assistant.css` | Panel, chips, streaming answer, input. 149 lines. | Browser |
| `ask-proxy.js` | Holds the API key. Runs the model turn. Has no database. | Node |
| `README.md` | This file. | — |

## How it works

The model does exactly two jobs: it decides which tool a sentence is
asking for, and it writes the reply from what that tool returned. Every
number is computed in the browser, from data the model never sees.

    question ─────────────► model picks a tool
                            ◄── {name, arguments}
    tool runs HERE, on real data
    reduce() → {kind, count, of, noun, phrase, rows, has_note}
    counts only ──────────► model writes the sentence
                            ◄── one or two sentences

A wrong answer is possible — a badly chosen tool. An *invented* answer is
not, because the model never holds a figure it didn't receive.

`reduce()` is the whole privacy design and is nine lines long. Names,
ids, salaries, grades and tax options never cross the network. Verified
over 120 question × client combinations: zero names transmitted.

## Running it

    export ANTHROPIC_API_KEY=sk-ant-...
    node ask-proxy.js                    # → http://localhost:5191

The browser probes `/health` once when the panel opens. If the proxy is
unreachable, or has no key, or errors, the assistant silently falls back
to its built-in keyword router and keeps answering — same numbers,
occasionally less natural wording. **No key is required to demo it.**

Settings live at the top of `ask-proxy.js`:

    ASK_PORT   default 5191
    ASK_MODEL  default claude-opus-4-8

## Lifting it into another product

The nine tools in `TOOLS` are the only part that touches data. Everything
above them — routing, reduction, composition, verification, the policy
index — is portable unchanged.

So: rewrite the nine tools against your data layer, keep the rest. The
module header lists the thirty portal symbols it currently expects.

Each tool returns a rich object (`header`, `sub`, `count`, `noun`,
`phrase`, `rows`, `note`, `buttons`, `chips`) which renders on screen,
and is reduced to counts before anything is transmitted. Keep that split
or the privacy property is lost.

## What it refuses

Approve, reject, publish, close a month, change an allocation, calculate
tax. Fixed wording, matched before any other routing, so "approve these
and tell me the total" refuses rather than half-complying. These are
features — an assistant that can approve a claim needs an authorisation
model, an audit trail and a liability answer.

## Known limits

- No memory between questions. "And in Kochi?" cannot work.
- Policy retrieval is tf-idf, not embeddings. It matches words, not
  meaning — a question sharing no vocabulary with the passage that
  answers it will miss.
- Small cohorts identify. "One person in Kochi hasn't allocated" names
  them when Kochi has one person. No minimum cohort size yet.
- Text and markdown policy uploads only. Real HR policies are PDFs.
- Tests ask each question once. Once a model routes, a one-in-three
  fault passes two times in three.
- CORS is open in the proxy. Lock it to your origin before production.

Full write-up: `../hr-chatbot-build-spec.html`.
