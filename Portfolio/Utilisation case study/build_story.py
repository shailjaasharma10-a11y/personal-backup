"""Generates story.html: the Utilisation case study in a centred, Framer-style layout."""
import sys, html

OUT = sys.argv[1]
V = "?v=3"
IMG = "img/screens/"

ON = ' class="is-on"'
SBAR = '<div class="sbar" aria-hidden="true"><span>9:41</span><span class="sig"><i></i><i></i><i></i><b></b></span></div>'


def phone(src, kind="scroll", alt="", extra_cls="", label=None, inner_extra=""):
    lab = f' tabindex="0" aria-label="{html.escape(label)}"' if label else ""
    img = f'<img src="{IMG}{src}{V}" alt="{html.escape(alt)}" loading="lazy">' if src else ""
    return (f'<div class="phone {extra_cls}"><div class="bezel"><div class="screen {kind}"{lab}>'
            f'{SBAR}{img}{inner_extra}</div></div></div>')


def stack(srcs, sid):
    imgs = "".join(f'<img{ON if i == 0 else ""} src="{IMG}{s}{V}" alt="">' for i, s in enumerate(srcs))
    return f'<div class="phone"><div class="bezel"><div class="screen stack" id="{sid}">{SBAR}{imgs}</div></div></div>'


def part(pid, letter, label):
    return f'<p class="part ap" id="{pid}"><i>{letter}</i>{label}</p>'


def rows(items, cls=""):
    """Grey FAQ-style rows: question visible, answer opens on hover, focus or tap."""
    out = []
    for q, a in items:
        out.append(f'<div class="row ap {cls}" tabindex="0"><div class="row-q"><span>{q}</span><b aria-hidden="true">+</b></div>'
                   f'<div class="row-a"><div><p>{a}</p></div></div></div>')
    return '<div class="rows">' + "".join(out) + "</div>"


# ---------------- content ----------------
SECTIONS = [  # id, number, rail label, parts
    ("overview", "01", "Overview", []),
    ("story", "02", "Context", [("p02a", "A", "The member")]),
    ("problem", "03", "The problem", [("p03a", "A", "The screens as they were"), ("p03b", "B", "Design objectives")]),
    ("rules", "04", "Constraints", [("p04a", "A", "The rulebook")]),
    ("decisions", "05", "Decisions", [("p05a", "A", "Plan first"), ("p05b", "B", "Split the wallet"), ("p05c", "C", "Plan-first everywhere")]),
    ("journey", "06", "The journey", [("p06a", "A", "Step by step"), ("p06b", "B", "When it isn't covered")]),
    ("states", "07", "Benefit states", [("p07a", "A", "Seven states"), ("p07b", "B", "Many partners")]),
    ("impact", "08", "Impact", [("p08a", "A", "Before and after"), ("p08b", "B", "What I'd measure")]),
    ("learned", "09", "What I learned", [("p09a", "A", "Four lessons")]),
    ("takeaway", "→", "Takeaway", []),
]

STEPS = [  # group part id, group label, screen, title, body
    ("p05a", "Decision 01 · Plan first", "your-plans.png", "Every plan, one card",
     "Anurag lands on their plans, not a catalogue. Policy number, validity, holder and status on each card, with shortcuts built from what that plan includes. Two exits: Manage or Utilize."),
    ("p05a", "Decision 01 · Plan first", "plan-details.png", "The plan explains itself",
     "Utilize opens the value up front: ₹63,000 in benefits. Quick actions come from the plan. Benefits read as places to go, each with its limit: Labs, avail up to ₹10,000."),
    ("p05b", "Decision 02 · Split the wallet", "before-usage.png", "Before: one pot of credits",
     "The first Usage Summary put every benefit into one pot. But a plan isn't one pot. Some benefits are money, others are visits."),
    ("p05b", "Decision 02 · Split the wallet", "usage-v2.png", "Credits and vouchers, apart",
     "Member first, because balances change with the person. The ceiling stated outright. Counts read as counts: 1 of 5 vouchers, Unlimited."),
    ("p05c", "Decision 03 · Plan-first everywhere", "labs.png", "Covered before the search",
     "On Labs, before Anurag types anything, the covered checkups sit on top, booked for free. Cashless booking shows its limit beside the action."),
    ("p05c", "Decision 03 · Plan-first everywhere", "details.png", "₹FREE, and it says why",
     "“Using plan benefits” sits right under the price, next to fasting and report times. The discount is never a mystery."),
    ("p05c", "Decision 03 · Plan-first everywhere", "cart.png", "Booking for: Plan Member",
     "The member is named and badged, so the right wallet pays. Savings itemised. Total payable: ₹0."),
    ("p05c", "Decision 03 · Plan-first everywhere", "slot.png", "Free slots, and a nudge",
     "Every slot is marked FREE. Pick 2:30 PM and the screen does the maths: “Your fasting starts 4:30 AM”."),
    ("p05c", "Decision 03 · Plan-first everywhere", "confirmed.png", "It doesn't say goodbye",
     "Below the booking, a family member's free check-up is waiting. Anurag came to use one benefit and leaves knowing about another."),
]

REEL = [
    ("checkups.png", "scroll", "Browse", "Recommended packages say “FREE using plan benefits” before any price."),
    ("search.png", "fit", "Search", "What's included and where prices start."),
    ("organs.png", "scroll", "Narrow down", "By organ, not jargon."),
    ("details.png", "scroll", "Package", "Home collection or lab visit, ₹FREE."),
    ("cart.png", "fit", "Cart", "Booking for a plan member. ₹0."),
    ("slot.png", "fit", "Slot", "Free slots, fasting worked out."),
    ("confirmed.png", "scroll", "Confirmed", "And the next benefit."),
]


def rail():
    items = []
    for sid, n, label, parts in SECTIONS:
        sp = "".join(f'<li><a href="#{pid}"><i>{l}</i>{t}</a></li>' for pid, l, t in parts)
        items.append(f'<li class="s" data-sec="{sid}"><a href="#{sid}"><b>{n}</b><span>{label}</span></a>'
                     f'<div class="sparts-wrap"><ol class="sparts">{sp}</ol></div></li>')
    return ('<nav class="srail" id="srail" aria-label="Case study sections"><ol>' + "".join(items) +
            '</ol><div class="srail-foot"><i><b id="readBar"></b></i><span id="readPct">0%</span></div></nav>')


def callouts(items):
    """Chips with leader lines that point at the phone: (side, top%, text)."""
    return "".join(f'<span class="co {side}" style="top:{top}%"><em>{t}</em><i></i></span>' for side, top, t in items)


steps_titles = "".join(f'<div class="hs-t{" is-on" if i == 0 else ""}"><p class="hs-k">{g}</p><h3>{t}</h3></div>' for i, (_, g, _, t, _) in enumerate(STEPS))
steps_bodies = "".join(f'<div class="hs-b{" is-on" if i == 0 else ""}"><p>{b}</p></div>' for i, (*_, b) in enumerate(STEPS))
steps_dots = "".join(f'<i{ON if i == 0 else ""}></i>' for i in range(len(STEPS)))
steps_mobile = "".join(
    f'<li class="ap"><p class="hs-k">{g}</p><h3>{t}</h3><p>{b}</p>{phone(s, "fit", t)}</li>' for (_, g, s, t, b) in STEPS)
step_parts = []
seen = set()
for i, (pid, *_rest) in enumerate(STEPS):
    if pid not in seen:
        seen.add(pid)
        step_parts.append(f'<span class="hs-anchor" id="{pid}" data-step="{i}"></span>')

reel = "".join(
    f'<figure class="rf">{phone(s, k, c)}<figcaption><span>0{i + 1} · {t}</span>{c}</figcaption></figure>'
    for i, (s, k, t, c) in enumerate(REEL))

PAGE = f'''<title>Anurag's ₹0 Booking</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&display=swap">
<style>
/* Layout: centred single column on white, after a Framer product page. Big centred statements, grey bento cards and rows,
   a scroll-driven hero, a sticky "how it works" sequence, callout chips with leader lines. Accent: the product's Bajaj blue.
   Deliberately single (light) theme. */
:root {{
  --bg: #FFFFFF; --bg-soft: #F6F8FB; --card: #F3F5F8; --card-2: #ECEFF4;
  --fg: #0E1013; --fg-2: #5B626C; --fg-3: #8B929B; --line: rgba(14,16,19,.08);
  --accent: #014C8D; --accent-tint: #E3EEF9; --accent-ink: #013A6C; --on-accent: #FFFFFF; --pill: #0E1013;
  --app-ink: #1E2730; --app-muted: #77818B; --app-line: #E5E9EE; --app-grey: #F3F5F7; --app-blue: #014C8D; --app-white: #FFFFFF;
  --s-ok: #2E7D4F; --s-ok-bg: #E3F2E8; --s-warn: #9A6410; --s-warn-bg: #FBEFD6; --s-stop: #B42318; --s-stop-bg: #FBE4E1; --s-info: #3A5A9A; --s-info-bg: #E4EAF6;
  --metal-1: #6E8FB5; --metal-2: #1B4775; --metal-3: #0B2C4F; --bezel: #050608;
  --display: "Inter Tight", "Inter", ui-sans-serif, system-ui, sans-serif;
  --sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --ease: cubic-bezier(.22,1,.36,1);
  --bar: 64px; --rail-w: 196px;
  color-scheme: light;
}}
* {{ box-sizing: border-box; }}
html {{ scroll-padding-top: calc(var(--bar) + env(safe-area-inset-top, 0px) + 12px); }}
body {{ margin: 0; background: var(--bg); color: var(--fg-2); font: 400 16px/1.6 var(--sans); -webkit-font-smoothing: antialiased; overflow-x: hidden; }}
p {{ margin: 0; text-wrap: pretty; }}
img {{ max-width: 100%; display: block; }}
a {{ color: inherit; }}
:focus-visible {{ outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 6px; }}
.wrap {{ width: 100%; max-width: 1120px; margin: 0 auto; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); }}
.num {{ font-variant-numeric: tabular-nums; }}

/* type */
.h1, .h2, .h3 {{ margin: 0; font-family: var(--display); font-weight: 700; color: var(--fg); text-wrap: balance; letter-spacing: -0.035em; }}
.h1 {{ font-size: clamp(2.8rem, 6.4vw, 5.2rem); line-height: 1; }}
.h2 {{ font-size: clamp(2rem, 4.2vw, 3.3rem); line-height: 1.04; }}
.h3 {{ font-size: clamp(1.25rem, 2vw, 1.6rem); line-height: 1.15; letter-spacing: -0.025em; font-weight: 600; }}
.hl {{ display: inline-block; padding: 0 .14em; border-radius: .16em; background: var(--accent-tint); color: var(--accent); }}
.mute {{ color: var(--fg-3); }}
.sub {{ max-width: 34rem; margin: 1rem auto 0; font-size: 1.06rem; line-height: 1.6; color: var(--fg-2); }}
.center {{ text-align: center; }}
.badge {{ display: inline-flex; align-items: center; gap: .5rem; padding: .4rem .8rem .4rem .45rem; border-radius: 999px; background: var(--card); font: 500 .82rem/1 var(--sans); color: var(--fg); }}
.badge i {{ display: grid; place-items: center; width: 20px; height: 20px; border-radius: 6px; background: var(--accent); color: var(--on-accent); font: 700 .55rem/1 var(--sans); font-style: normal; }}
.btn {{ display: inline-flex; align-items: center; gap: .55rem; padding: .78rem 1.15rem; border-radius: 999px; background: var(--pill); color: #FFFFFF; font: 600 .9rem/1 var(--sans); text-decoration: none; box-shadow: 0 8px 20px -10px rgba(14,16,19,.6); transition: translate .35s var(--ease), box-shadow .35s var(--ease); }}
.btn:hover {{ translate: 0 -2px; box-shadow: 0 14px 28px -12px rgba(14,16,19,.6); }}
.fine {{ font-size: .86rem; color: var(--fg-3); }}

/* nav bar */
body::before {{ content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 61; background: var(--bg); }}
.bar {{ position: fixed; z-index: 60; top: env(safe-area-inset-top, 0px); left: 0; right: 0; height: var(--bar); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 1rem; padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); background: rgba(255,255,255,.82); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); border-bottom: 1px solid var(--line); }}
.logo {{ display: inline-flex; align-items: center; gap: .6rem; font: 600 .98rem/1 var(--display); color: var(--fg); text-decoration: none; letter-spacing: -0.01em; }}
.logo b {{ display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: var(--accent); color: var(--on-accent); font: 700 .66rem/1 var(--sans); }}
.bar nav {{ display: flex; gap: 1.6rem; }}
.bar nav a {{ font: 500 .86rem/1 var(--sans); color: var(--fg-2); text-decoration: none; transition: color .25s; }}
.bar nav a:hover, .bar nav a.on {{ color: var(--fg); }}
.bar .btn {{ justify-self: end; padding: .62rem 1rem; font-size: .84rem; }}
.bar-prog {{ position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; }}
.bar-prog i {{ display: block; height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); }}

/* fixed side rail */
.srail {{ position: fixed; z-index: 50; left: max(20px, env(safe-area-inset-left, 0px)); top: calc(var(--bar) + env(safe-area-inset-top, 0px) + 28px); width: var(--rail-w); max-height: calc(100vh - var(--bar) - 56px); overflow-y: auto; scrollbar-width: none; display: flex; flex-direction: column; gap: 1rem; }}
.srail::-webkit-scrollbar {{ display: none; }}
.srail > ol {{ list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }}
.srail .s > a {{ display: flex; gap: .6rem; align-items: baseline; padding: .38rem .6rem; border-radius: 10px; font: 500 .84rem/1.3 var(--sans); color: var(--fg-3); text-decoration: none; transition: color .3s var(--ease), background-color .3s var(--ease); }}
.srail .s > a b {{ flex: none; width: 1.3rem; font: 600 .7rem/1.6 var(--sans); color: #B4BAC2; transition: color .3s; }}
.srail .s > a:hover {{ color: var(--fg); }}
.srail .s.done > a {{ color: var(--fg-2); }}
.srail .s.done > a b {{ color: var(--accent); }}
.srail .s.on > a {{ color: var(--fg); background: var(--card); }}
.srail .s.on > a b {{ color: var(--accent); }}
.sparts-wrap {{ display: grid; grid-template-rows: 0fr; transition: grid-template-rows .5s var(--ease); }}
.s.on .sparts-wrap {{ grid-template-rows: 1fr; }}
.sparts {{ overflow: hidden; list-style: none; margin: 0; padding: 0 0 0 1.95rem; }}
.sparts li:first-child {{ margin-top: .35rem; }} .sparts li:last-child {{ margin-bottom: .45rem; }}
.sparts a {{ display: flex; gap: .45rem; padding: .26rem 0 .26rem .65rem; border-left: 2px solid var(--line); font: 400 .78rem/1.35 var(--sans); color: var(--fg-3); text-decoration: none; transition: color .3s var(--ease), border-color .3s var(--ease), padding .3s var(--ease); }}
.sparts a i {{ font-style: normal; font-weight: 600; font-size: .7rem; }}
.sparts a:hover {{ color: var(--fg); }}
.sparts a.on {{ color: var(--fg); border-left-color: var(--accent); padding-left: .85rem; }}
.sparts a.on i {{ color: var(--accent); }}
.s.on .sparts li {{ animation: sp-in .45s var(--ease) both; }}
.s.on .sparts li:nth-child(2) {{ animation-delay: .06s; }} .s.on .sparts li:nth-child(3) {{ animation-delay: .12s; }}
@keyframes sp-in {{ from {{ opacity: 0; transform: translateX(-6px); }} }}
.srail-foot {{ display: flex; align-items: center; gap: .6rem; padding: 0 .6rem; font: 600 .7rem/1 var(--sans); color: var(--fg-3); }}
.srail-foot i {{ flex: 1; height: 3px; border-radius: 3px; background: var(--card-2); overflow: hidden; }}
.srail-foot b {{ display: block; height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); }}
@media (max-width: 1279px) {{ .srail {{ display: none; }} }}
@media (min-width: 1280px) {{ main {{ padding-left: calc(var(--rail-w) + 28px); }} }}

/* sections */
main {{ padding-top: var(--bar); }}
.sec {{ padding-block: clamp(5rem, 10vw, 8.5rem); }}
.sec.soft {{ background: var(--bg-soft); }}
.head {{ text-align: center; max-width: 46rem; margin: 0 auto clamp(2.5rem, 5vw, 4rem); }}
.part {{ display: flex; justify-content: center; align-items: center; gap: .55rem; margin: clamp(3.5rem, 7vw, 5.5rem) 0 1.4rem; font: 600 .78rem/1 var(--sans); color: var(--fg); }}
.part i {{ display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 .66rem/1 var(--sans); font-style: normal; }}
.head + .part, .part:first-child {{ margin-top: 0; }}

/* phone mockup */
.phone {{ --w: 280px; --sb: calc(var(--w) * .105); position: relative; width: min(var(--w), 100%); aspect-ratio: 9 / 19.5; margin-inline: auto; padding: 3px; border-radius: calc(var(--w) * .155); background: linear-gradient(150deg, var(--metal-1) 0%, var(--metal-2) 22%, var(--metal-3) 50%, var(--metal-2) 78%, var(--metal-1) 100%); box-shadow: 0 0 0 1px rgba(14,16,19,.14), 0 50px 80px -48px rgba(1,76,141,.45), 0 24px 44px -28px rgba(14,16,19,.4); transition: transform .6s var(--ease), box-shadow .6s var(--ease); }}
.phone::before, .phone::after {{ content: ""; position: absolute; right: -3px; width: 3px; border-radius: 0 3px 3px 0; background: linear-gradient(90deg, var(--metal-3), var(--metal-1)); }}
.phone::before {{ top: 21%; height: 8%; }} .phone::after {{ top: 33%; height: 15%; }}
.bezel {{ position: relative; height: 100%; padding: calc(var(--w) * .028); border-radius: calc(var(--w) * .145); background: var(--bezel); }}
.bezel::before {{ content: ""; position: absolute; z-index: 5; left: 50%; bottom: calc(var(--w) * .028 + 7px); width: 34%; height: 4px; margin-left: -17%; border-radius: 4px; background: rgba(14,16,19,.5); }}
.bezel::after {{ content: ""; position: absolute; z-index: 4; inset: calc(var(--w) * .028); border-radius: calc(var(--w) * .12); pointer-events: none; background: linear-gradient(118deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.05) 16%, transparent 34%); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); }}
.screen {{ position: relative; height: 100%; overflow: hidden; border-radius: calc(var(--w) * .12); background: var(--app-white); }}
.screen img {{ width: 100%; height: auto; }}
.screen.scroll {{ overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }}
.screen.scroll::-webkit-scrollbar {{ display: none; }}
.screen.fit > img {{ height: calc(100% - var(--sb)); object-fit: cover; object-position: top; }}
.screen.stack img {{ position: absolute; left: 0; right: 0; top: var(--sb); height: calc(100% - var(--sb)); object-fit: cover; object-position: top; opacity: 0; transform: translateY(9%) scale(1.03); transition: opacity .55s var(--ease), transform .8s var(--ease); }}
.screen.stack img.is-on {{ opacity: 1; transform: none; z-index: 1; }}
.screen.stack img.is-out {{ opacity: 0; transform: translateY(-5%) scale(.96); }}
.sbar {{ position: sticky; top: 0; z-index: 3; height: var(--sb); display: flex; justify-content: space-between; align-items: center; padding: 0 calc(var(--w) * .085); background: var(--app-white); font: 600 calc(var(--w) * .042)/1 var(--sans); color: var(--app-ink); }}
.screen.stack .sbar {{ position: absolute; left: 0; right: 0; }}
.sbar::after {{ content: ""; position: absolute; left: 50%; top: calc(var(--sb) * .2); width: calc(var(--w) * .27); height: calc(var(--sb) * .6); margin-left: calc(var(--w) * -.135); border-radius: 999px; background: #000; }}
.sig {{ display: flex; align-items: flex-end; gap: 2px; }}
.sig i {{ width: 3px; background: var(--app-ink); border-radius: 1px; }}
.sig i:nth-child(1) {{ height: 5px; }} .sig i:nth-child(2) {{ height: 7px; }} .sig i:nth-child(3) {{ height: 9px; }}
.sig b {{ width: 18px; height: 9px; margin-left: 5px; border: 1.5px solid var(--app-ink); border-radius: 3px; padding: 1px; background: linear-gradient(90deg, var(--app-ink) 70%, transparent 70%) content-box; }}
.phone.is-tilt {{ box-shadow: 0 0 0 1px rgba(14,16,19,.14), 0 70px 90px -46px rgba(1,76,141,.55), 0 30px 50px -26px rgba(14,16,19,.45); }}

/* hero: a scroll sequence. The copy lifts away, the phone rises, the chips gather, a second line lands */
.hero {{ position: relative; height: 230vh; --p: 0; }}
.hero-stick {{ position: sticky; top: var(--bar); height: calc(100vh - var(--bar)); overflow: hidden; }}
.hero-copy {{ position: absolute; inset: 0 0 auto; padding-top: clamp(1.8rem, 5vh, 3.4rem); text-align: center; transform: translateY(calc(var(--p) * -26vh)); opacity: clamp(0, calc(1 - var(--p) * 2.4), 1); filter: blur(calc(var(--p) * 14px)); }}
.hero-copy .h1 {{ margin-top: 1.2rem; }}
.hero-copy .btn {{ margin-top: 1.6rem; }}
.hero-phone {{ position: absolute; left: 50%; width: 300px; margin-left: -150px; top: calc(56vh + var(--p) * (4vh - 650px)); }}
.hero-phone .phone {{ --w: 300px; }}
.hero-phone .screen img {{ transform: translateY(calc(var(--p) * -18%)); }}
.chip {{ position: absolute; z-index: 3; display: flex; align-items: center; gap: .6rem; padding: .55rem .85rem .55rem .55rem; border-radius: 16px; background: rgba(255,255,255,.9); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 18px 40px -20px rgba(14,16,19,.35), 0 0 0 1px var(--line); white-space: nowrap; }}
.chip i {{ display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: var(--accent-tint); color: var(--accent); font: 700 .8rem/1 var(--sans); font-style: normal; }}
.chip b {{ display: block; font: 700 1rem/1.1 var(--display); color: var(--fg); letter-spacing: -0.02em; }}
.chip small {{ font-size: .74rem; color: var(--fg-3); }}
.hero .chip {{ opacity: clamp(0, calc((var(--p) - .25) * 3), 1); }}
.hero .chip.c1 {{ left: calc(50% - 360px - var(--p) * 30px); top: 34%; }}
.hero .chip.c2 {{ left: calc(50% + 190px + var(--p) * 30px); top: 30%; }}
.hero .chip.c3 {{ left: calc(50% - 380px - var(--p) * 50px); top: 58%; filter: blur(1.5px); }}
.hero .chip.c4 {{ left: calc(50% + 210px + var(--p) * 50px); top: 62%; }}
.hero-line {{ position: absolute; left: 0; right: 0; bottom: 8vh; text-align: center; opacity: clamp(0, calc((var(--p) - .45) * 3), 1); transform: translateY(calc((1 - var(--p)) * 40px)); }}
.hero-line .h2 {{ font-size: clamp(2.2rem, 5vw, 4rem); }}
.hero-scroll {{ position: absolute; left: 50%; bottom: 2.2rem; transform: translateX(-50%); font: 500 .78rem/1 var(--sans); color: var(--fg-3); opacity: clamp(0, calc(1 - var(--p) * 5), 1); }}

/* glance */
.glance {{ display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }}
.g {{ background: var(--card); border-radius: 22px; padding: 1.4rem 1.4rem 1.5rem; display: grid; gap: .3rem; align-content: start; }}
.g b {{ font: 700 clamp(2.2rem, 4vw, 3rem)/1 var(--display); letter-spacing: -0.04em; color: var(--fg); }}
.g strong {{ font: 600 .95rem/1.3 var(--sans); color: var(--fg); margin-top: .5rem; }}
.g span {{ font-size: .86rem; color: var(--fg-3); }}
.meta {{ display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; margin-top: 1.4rem; }}
.meta span {{ padding: .5rem .85rem; border-radius: 999px; background: var(--card); font: 500 .82rem/1 var(--sans); color: var(--fg-2); }}
.meta span b {{ color: var(--fg); font-weight: 600; }}
.meta .ph {{ color: var(--accent); }}

/* context */
.scn {{ max-width: 520px; margin: 0 auto; background: var(--card); border-radius: 24px; padding: 1.4rem; display: grid; gap: .4rem; }}
.scn div {{ display: flex; justify-content: space-between; gap: 1rem; padding: .8rem 1rem; border-radius: 14px; background: var(--bg); }}
.scn dt, .scn span {{ font-size: .86rem; color: var(--fg-3); }}
.scn strong {{ font: 600 .95rem/1.3 var(--sans); color: var(--fg); text-align: right; }}

/* problem: three phones with callouts */
.trio {{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(1rem, 2vw, 2rem); align-items: start; }}
.cf {{ position: relative; margin: 0; }}
.cf .phone {{ --w: 230px; }}
.cf figcaption {{ margin-top: 1.4rem; text-align: center; }}
.cf figcaption b {{ display: block; font: 600 1.05rem/1.3 var(--display); color: var(--fg); letter-spacing: -0.01em; }}
.cf figcaption span {{ display: block; margin-top: .35rem; font-size: .9rem; color: var(--fg-2); max-width: 28ch; margin-inline: auto; }}
.co {{ position: absolute; z-index: 6; display: flex; align-items: center; pointer-events: none; }}
.co em {{ font-style: normal; padding: .42rem .7rem; border-radius: 999px; background: #FFFFFF; box-shadow: 0 10px 24px -12px rgba(14,16,19,.35), 0 0 0 1px var(--line); font: 600 .74rem/1.25 var(--sans); color: var(--fg); max-width: 150px; text-align: left; }}
.co i {{ flex: none; width: 22px; height: 1.5px; background: var(--accent); position: relative; transform-origin: inherit; }}
.co i::after {{ content: ""; position: absolute; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px rgba(1,76,141,.18); }}
.co.l {{ right: calc(50% + 115px - 78px); flex-direction: row; transform-origin: right; }}
.co.l i::after {{ right: -4px; }}
.co.r {{ left: calc(50% + 115px - 78px); flex-direction: row-reverse; transform-origin: left; }}
.co.r i::after {{ left: -4px; }}
.pull {{ max-width: 30ch; margin: clamp(3rem, 6vw, 4.5rem) auto 0; text-align: center; font: 700 clamp(1.6rem, 3vw, 2.4rem)/1.12 var(--display); letter-spacing: -0.03em; color: var(--fg); }}

/* rows (FAQ style) */
.rows {{ max-width: 760px; margin: 0 auto; display: grid; gap: 10px; }}
.row {{ border-radius: 16px; background: var(--card); padding: 0 1.2rem; cursor: default; transition: background-color .35s var(--ease); }}
.row-q {{ display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 1.05rem 0; font: 500 1rem/1.35 var(--sans); color: var(--fg); }}
.row-q b {{ flex: none; font: 400 1.3rem/1 var(--sans); color: var(--fg-2); transition: transform .45s var(--ease), color .3s; }}
.row-a {{ display: grid; grid-template-rows: 0fr; transition: grid-template-rows .5s var(--ease); }}
.row-a > div {{ overflow: hidden; }}
.row-a p {{ padding: 0 0 1.1rem; color: var(--fg-2); max-width: 60ch; opacity: 0; transform: translateY(-6px); transition: opacity .4s var(--ease), transform .5s var(--ease); }}
.row:hover, .row:focus-within, .row.open {{ background: var(--card-2); }}
.row:hover .row-a, .row:focus-within .row-a, .row.open .row-a {{ grid-template-rows: 1fr; }}
.row:hover .row-a p, .row:focus-within .row-a p, .row.open .row-a p {{ opacity: 1; transform: none; }}
.row:hover .row-q b, .row:focus-within .row-q b, .row.open .row-q b {{ transform: rotate(45deg); color: var(--accent); }}
.row.ba .row-a p b {{ color: var(--accent); font-weight: 600; }}
.row.ba .row-a p s {{ color: var(--fg-3); }}

/* bento */
.bento {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }}
.card {{ background: var(--card); border-radius: 26px; padding: 1.5rem; display: grid; gap: 1.2rem; align-content: space-between; min-height: 260px; transition: translate .5s var(--ease), background-color .4s; }}
.card:hover {{ translate: 0 -4px; background: var(--card-2); }}
.card .vis {{ display: flex; flex-wrap: wrap; gap: .5rem; align-content: flex-start; min-height: 96px; }}
.card .vis span {{ padding: .5rem .8rem; border-radius: 12px; background: var(--bg); box-shadow: 0 8px 20px -14px rgba(14,16,19,.3); font: 600 .82rem/1 var(--sans); color: var(--fg); }}
.card .vis span.on {{ background: var(--accent); color: var(--on-accent); }}
.card .vis span.off {{ color: var(--fg-3); text-decoration: line-through; }}
.card h3 {{ margin: 0; font: 600 1.1rem/1.3 var(--display); color: var(--fg); letter-spacing: -0.01em; }}
.card p {{ font-size: .92rem; color: var(--fg-2); margin-top: .3rem; }}
.card p b {{ color: var(--accent); font-weight: 600; }}

/* how it works: sticky sequence */
.how {{ position: relative; height: calc({len(STEPS)} * 70vh + 100vh); }}
.hs-anchor {{ position: absolute; left: 0; height: 1px; }}
.how-stage {{ --hw: min(300px, calc((100vh - var(--bar) - 150px) / 2.17)); position: sticky; top: var(--bar); height: calc(100vh - var(--bar)); display: grid; grid-template-columns: minmax(0, 1fr) var(--hw) minmax(0, 1fr); align-items: center; gap: clamp(2rem, 5vw, 4.5rem); }}
.how-stage .phone {{ --w: var(--hw); width: var(--hw); }}
.hs-col {{ position: relative; height: 240px; }}
.hs-t, .hs-b {{ position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; opacity: 0; filter: blur(8px); transform: translateY(18px); transition: opacity .55s var(--ease), filter .55s var(--ease), transform .7s var(--ease); pointer-events: none; }}
.hs-t {{ text-align: right; align-items: flex-end; }}
.hs-t.is-on, .hs-b.is-on {{ opacity: 1; filter: none; transform: none; pointer-events: auto; }}
.hs-t.is-out, .hs-b.is-out {{ transform: translateY(-18px); }}
.hs-k {{ font: 600 .78rem/1.3 var(--sans); color: var(--accent); margin-bottom: .7rem; }}
.hs-t h3 {{ margin: 0; font: 700 clamp(1.8rem, 3.2vw, 2.7rem)/1.04 var(--display); letter-spacing: -0.035em; color: var(--fg); max-width: 12ch; text-wrap: balance; }}
.hs-b p {{ font-size: 1.02rem; line-height: 1.6; color: var(--fg-2); max-width: 30ch; }}
.hs-meta {{ position: absolute; left: 50%; bottom: 1.6rem; transform: translateX(-50%); display: flex; align-items: center; gap: .9rem; font: 600 .78rem/1 var(--sans); color: var(--fg-3); }}
.hs-dots {{ display: flex; gap: 6px; }}
.hs-dots i {{ width: 7px; height: 7px; border-radius: 7px; background: var(--card-2); transition: width .45s var(--ease), background-color .3s; }}
.hs-dots i.is-on {{ width: 22px; background: var(--accent); }}
.hs-dots i.done {{ background: rgba(1,76,141,.35); }}
.how-list {{ display: none; list-style: none; margin: 0; padding: 0; }}

/* journey reel */
.spine {{ list-style: none; margin: 0 auto 1.4rem; padding: 0; display: flex; justify-content: center; flex-wrap: wrap; gap: .4rem; }}
.spine li {{ padding: .45rem .8rem; border-radius: 999px; background: var(--card); font: 500 .8rem/1 var(--sans); color: var(--fg-3); transition: background-color .4s var(--ease), color .4s; }}
.spine li.on {{ background: var(--accent-tint); color: var(--accent); }}
.reel-wrap {{ position: relative; }}
.reel {{ display: flex; gap: 22px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 1.2rem calc(50% - 125px) 1.6rem; scrollbar-width: none; }}
.reel::-webkit-scrollbar {{ display: none; }}
.rf {{ flex: none; width: 250px; margin: 0; scroll-snap-align: center; transition: transform .6s var(--ease), opacity .6s var(--ease), filter .6s var(--ease); }}
.rf .phone {{ --w: 250px; }}
.rf:not(.is-center) {{ transform: scale(.9); opacity: .55; filter: saturate(.6); }}
.rf figcaption {{ margin-top: 1rem; text-align: center; font-size: .88rem; color: var(--fg-2); }}
.rf figcaption span {{ display: block; margin-bottom: .25rem; font: 600 .8rem/1 var(--sans); color: var(--fg); }}
.reel-btns {{ display: flex; justify-content: center; gap: .5rem; margin-top: .4rem; }}
.reel-btns button {{ width: 44px; height: 44px; border-radius: 50%; border: 0; background: var(--card); color: var(--fg); font: 500 1rem/1 var(--sans); cursor: pointer; transition: background-color .3s, color .3s, transform .3s var(--ease); }}
.reel-btns button:hover {{ background: var(--pill); color: #FFFFFF; transform: scale(1.06); }}
.side {{ display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center; max-width: 900px; margin: 0 auto; background: var(--card); border-radius: 28px; padding: clamp(1.5rem, 3vw, 2.5rem); }}
.side .phone {{ --w: 220px; }}
.side .h3 {{ font-size: clamp(1.5rem, 2.6vw, 2rem); font-weight: 700; }}
.side p {{ margin-top: .8rem; max-width: 42ch; }}

/* states */
.st {{ display: grid; grid-template-columns: minmax(0, 1fr) 270px; gap: clamp(2rem, 5vw, 4rem); align-items: center; background: var(--card); border-radius: 30px; padding: clamp(1.5rem, 4vw, 3rem); }}
.st .phone {{ --w: 270px; }}
.states {{ display: flex; flex-wrap: wrap; gap: .45rem; margin-top: 1.4rem; }}
.states button {{ padding: .6rem .9rem; border-radius: 999px; border: 0; background: var(--bg); color: var(--fg-2); font: 500 .84rem/1 var(--sans); cursor: pointer; box-shadow: 0 0 0 1px var(--line); transition: background-color .3s, color .3s, transform .3s var(--ease); }}
.states button:hover {{ transform: translateY(-2px); color: var(--fg); }}
.states button[aria-selected="true"] {{ background: var(--accent); color: var(--on-accent); box-shadow: none; }}
.rulebox {{ margin-top: 1.2rem; min-height: 3.4rem; padding: .9rem 1rem; border-radius: 14px; background: var(--bg); color: var(--fg); font-size: .95rem; }}
.brands {{ display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; }}
.brands span {{ padding: .7rem 1.1rem; border-radius: 14px; background: var(--card); font: 600 .95rem/1 var(--display); color: var(--fg); letter-spacing: -0.01em; transition: translate .4s var(--ease), background-color .3s; }}
.brands span:hover {{ translate: 0 -3px; background: var(--accent-tint); color: var(--accent); }}
.mock {{ position: absolute; left: 0; right: 0; bottom: 0; top: var(--sb); display: flex; flex-direction: column; font: 400 11.5px/1.35 var(--sans); color: var(--app-ink); background: var(--app-white); }}
.mock .ttl {{ padding: 10px 18px 14px; font: 600 15px/1.2 var(--sans); }}
.mock .bd {{ padding: 0 16px; display: grid; gap: 12px; }}
.mock .bd.swap {{ animation: swap .45s var(--ease); }}
@keyframes swap {{ from {{ opacity: .25; transform: translateY(8px); }} }}
.mplan {{ background: linear-gradient(135deg, #012E55, #014C8D); color: var(--app-white); border-radius: 14px; padding: 15px; display: grid; gap: 6px; }}
.mplan .r {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; }}
.mplan b {{ font: 700 14px/1.2 var(--sans); }}
.mplan small {{ font-size: 10.5px; opacity: .85; }}
.pill {{ font: 600 9.5px/1 var(--sans); padding: 5px 8px; border-radius: 999px; white-space: nowrap; }}
.pill.ok {{ background: var(--s-ok-bg); color: var(--s-ok); }} .pill.warn {{ background: var(--s-warn-bg); color: var(--s-warn); }}
.pill.stop {{ background: var(--s-stop-bg); color: var(--s-stop); }} .pill.info {{ background: var(--s-info-bg); color: var(--s-info); }}
.mban {{ border-radius: 10px; padding: 11px; display: grid; gap: 2px; font-size: 11px; }}
.mban b {{ font: 700 12px/1.2 var(--sans); }}
.mban.ok {{ background: var(--s-ok-bg); color: var(--s-ok); }} .mban.warn {{ background: var(--s-warn-bg); color: var(--s-warn); }}
.mban.stop {{ background: var(--s-stop-bg); color: var(--s-stop); }} .mban.info {{ background: var(--s-info-bg); color: var(--s-info); }}
.mben {{ display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 11px; border: 1px solid var(--app-line); border-radius: 12px; }}
.mben::before {{ content: ""; width: 32px; height: 32px; border-radius: 9px; background: #E3EEF9; }}
.mben b {{ display: block; font: 600 12px/1.25 var(--sans); }}
.mben small {{ font-size: 10.5px; color: var(--app-muted); }}
.mben.dim {{ opacity: .55; }}
.mbtn {{ text-align: center; padding: 12px; border-radius: 10px; font: 600 12.5px/1 var(--sans); background: var(--app-blue); color: var(--app-white); }}
.mbtn.ghost {{ background: transparent; color: var(--app-ink); border: 1px solid var(--app-ink); }}
.mbtn.off {{ background: var(--app-grey); color: var(--app-muted); }}

/* impact */
.measure {{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }}
.m {{ background: var(--card); border-radius: 22px; padding: 1.3rem 1.3rem 1.4rem; transition: translate .5s var(--ease), background-color .4s; }}
.m:hover {{ translate: 0 -4px; background: var(--accent-tint); }}
.m span {{ font: 600 .76rem/1 var(--sans); color: var(--accent); }}
.m h3 {{ margin: .7rem 0 .35rem; font: 600 1.05rem/1.3 var(--display); color: var(--fg); }}
.m p {{ font-size: .9rem; }}
.caveat {{ max-width: 760px; margin: 1.4rem auto 0; padding: 1rem 1.2rem; border-radius: 16px; background: var(--accent-tint); color: var(--accent-ink); font-size: .92rem; text-align: center; }}

/* closing */
.end {{ text-align: center; }}
.app-icon {{ width: 92px; height: 92px; margin: 0 auto 1.4rem; border-radius: 26px; display: grid; place-items: center; background: linear-gradient(145deg, #1F6FCB, #014C8D 60%, #012E55); color: #FFFFFF; font: 700 1.5rem/1 var(--display); letter-spacing: -0.03em; box-shadow: 0 24px 50px -22px rgba(1,76,141,.7); }}
.end .h2 {{ max-width: 18ch; margin: 1.2rem auto 0; }}
.end .btn {{ margin-top: 1.8rem; }}
.foot {{ border-top: 1px solid var(--line); padding-top: 2.4rem; }}
.foot-top {{ display: flex; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }}
.foot-top p {{ font-size: .86rem; color: var(--fg-3); }}
.foot-top p b {{ display: block; font: 600 .95rem/1.3 var(--display); color: var(--fg); }}
.foot-links {{ display: flex; gap: 3rem; font-size: .88rem; }}
.foot-links div {{ display: grid; gap: .45rem; }}
.foot-links span {{ font-size: .76rem; color: var(--fg-3); }}
.foot-links a {{ color: var(--fg); text-decoration: none; }}
.foot-links a:hover {{ color: var(--accent); }}
.wordmark {{ margin: clamp(2rem, 5vw, 3.5rem) 0 0; font: 700 clamp(2.6rem, 9.4vw, 8.4rem)/.9 var(--display); letter-spacing: -0.055em; color: var(--fg); white-space: nowrap; overflow: hidden; }}
.wordmark span {{ color: var(--accent); }}
.foot-base {{ display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; padding: 1.2rem 0 2rem; font-size: .76rem; color: var(--fg-3); }}

/* responsive */
@media (max-width: 1180px) {{ .co {{ display: none; }} }}
@media (max-width: 1000px) {{
  .glance {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
  .trio {{ grid-template-columns: minmax(0, 1fr); gap: 4rem; }}
  .how {{ height: auto; }}
  .how-stage {{ display: none; }}
  .how-list {{ display: grid; gap: 3.5rem; max-width: 520px; margin: 0 auto; }}
  .how-list li {{ text-align: center; }}
  .how-list h3 {{ margin: 0; font: 700 1.8rem/1.08 var(--display); letter-spacing: -0.03em; color: var(--fg); }}
  .how-list p:not(.hs-k) {{ margin: .7rem auto 1.4rem; max-width: 36ch; }}
  .how-list .phone {{ --w: 260px; }}
  .hs-anchor {{ position: static; display: block; }}
  .st, .side {{ grid-template-columns: minmax(0, 1fr); }}
  .st .phone, .side .phone {{ margin-inline: auto; }}
  .measure {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
  .hero .chip.c1, .hero .chip.c3 {{ left: 4%; }}
  .hero .chip.c2, .hero .chip.c4 {{ left: auto; right: 4%; }}
}}
@media (max-width: 760px) {{
  .bar {{ grid-template-columns: 1fr auto; }}
  .bar nav {{ display: none; }}
  .bento, .measure {{ grid-template-columns: minmax(0, 1fr); }}
  .hero .chip {{ display: none; }}
  .co {{ display: none; }}
  .hero-phone {{ width: 260px; margin-left: -130px; }}
  .hero-phone .phone {{ --w: 260px; }}
  .foot-links {{ gap: 2rem; }}
}}
@media (max-width: 520px) {{
  .glance {{ grid-template-columns: minmax(0, 1fr); }}
}}

/* motion */
@media (prefers-reduced-motion: reduce) {{
  .hero {{ height: auto; }}
  .hero-stick {{ position: relative; top: 0; height: auto; overflow: visible; padding-bottom: 3rem; }}
  .hero-copy, .hero-phone, .hero-line {{ position: relative; inset: auto; left: auto; top: auto; margin: 0 auto; transform: none; opacity: 1; filter: none; }}
  .hero-phone {{ margin-top: 2.5rem; }}
  .hero-line, .hero .chip, .hero-scroll {{ display: none; }}
  .how {{ height: auto; }} .how-stage {{ display: none; }}
  .how-list {{ display: grid; gap: 3.5rem; max-width: 520px; margin: 0 auto; }}
  .how-list li {{ text-align: center; }}
  .how-list .phone {{ --w: 260px; margin-top: 1.4rem; }}
}}
@media (prefers-reduced-motion: no-preference) {{
  html {{ scroll-behavior: smooth; }}
  .hero .chip {{ animation: float 6s ease-in-out infinite; }}
  .hero .chip.c2 {{ animation-delay: -1.5s; }} .hero .chip.c3 {{ animation-delay: -3s; }} .hero .chip.c4 {{ animation-delay: -4.5s; }}
  @keyframes float {{ 50% {{ translate: 0 -10px; }} }}
  .hero-copy > * {{ animation: blur-in 1s var(--ease) both; }}
  .hero-copy > :nth-child(2) {{ animation-delay: .08s; }} .hero-copy > :nth-child(3) {{ animation-delay: .16s; }} .hero-copy > :nth-child(4) {{ animation-delay: .24s; }}
  .hero-phone {{ animation: rise-in 1.3s var(--ease) .25s both; }}
  @keyframes blur-in {{ from {{ opacity: 0; filter: blur(10px); transform: translateY(16px); }} }}
  @keyframes rise-in {{ from {{ opacity: 0; translate: 0 120px; }} }}
  .wordmark span {{ display: inline-block; }}

  /* scroll-driven appear: anything without support simply stays put and visible */
  @supports (animation-timeline: view()) {{
    .ap, .head > *, .g, .card, .m, .scn, .side, .st, .brands span, .caveat, .pull, .spine li, .reel-btns, .end .wrap > *, .foot-top, .wordmark {{
      animation: appear linear both; animation-timeline: view(); animation-range: entry 0% entry 75%;
    }}
    @keyframes appear {{ from {{ opacity: 0; filter: blur(10px); transform: translateY(30px); }} }}
    .cf {{ animation: phone-in linear both; animation-timeline: view(); animation-range: entry 0% cover 35%; }}
    @keyframes phone-in {{ from {{ opacity: .1; transform: perspective(1400px) translateY(90px) rotateX(18deg) scale(.94); }} }}
    .co {{ animation: callout linear both; animation-timeline: view(); animation-range: entry 30% cover 45%; }}
    @keyframes callout {{ from {{ opacity: 0; filter: blur(6px); }} }}
    .co i {{ animation: line linear both; animation-timeline: view(); animation-range: entry 40% cover 45%; }}
    @keyframes line {{ from {{ transform: scaleX(0); }} }}
    .g:nth-child(2), .card:nth-child(2), .m:nth-child(2) {{ animation-range: entry 8% entry 83%; }}
    .g:nth-child(3), .m:nth-child(3) {{ animation-range: entry 16% entry 91%; }}
    .g:nth-child(4), .card:nth-child(4) {{ animation-range: entry 24% entry 99%; }}
    .wordmark {{ animation-name: word; animation-range: entry 0% entry 100%; }}
    @keyframes word {{ from {{ opacity: 0; transform: translateY(60%); filter: blur(12px); letter-spacing: 0; }} }}
  }}
}}
</style>

<header class="bar">
  <a class="logo" href="#overview"><b>BF</b>Utilisation</a>
  <nav aria-label="Sections"><a href="#story">Story</a><a href="#problem">Problem</a><a href="#decisions">Decisions</a><a href="#journey">Journey</a><a href="#impact">Impact</a></nav>
  <a class="btn" href="#decisions">See the redesign</a>
  <div class="bar-prog" aria-hidden="true"><i id="prog"></i></div>
</header>

{rail()}

<main>

<!-- ============ 01 HERO ============ -->
<section class="hero" id="overview">
  <div class="hero-stick">
    <div class="hero-copy wrap">
      <span class="badge"><i>BF</i>Case study · Bajaj Finserv Health</span>
      <h1 class="h1">Health benefits, <span class="hl">easier</span> to use.</h1>
      <p class="sub">Redesigning the Utilisation experience: how employees find their plan, see what's covered, and get to a booking.</p>
      <a class="btn" href="#story">Follow one booking ↓</a>
    </div>
    <div class="hero-phone">{phone("your-plans.png", "fit", "Your Plans: plan cards with Manage and Utilize")}</div>
    <div class="chip c1"><i>₹</i><div><b>₹63,000</b><small>Plan benefits</small></div></div>
    <div class="chip c2"><i>✓</i><div><b>Plan Member</b><small>Booking for</small></div></div>
    <div class="chip c3"><i>7</i><div><b>7 states</b><small>Each with a next step</small></div></div>
    <div class="chip c4"><i>0</i><div><b>₹0</b><small>Total payable</small></div></div>
    <div class="hero-line"><h2 class="h2">One member. <span class="mute">One thyroid test.</span></h2></div>
    <p class="hero-scroll">Scroll</p>
  </div>
</section>

<!-- glance -->
<section class="sec" style="padding-top:clamp(3rem,6vw,5rem)">
  <div class="wrap">
    <div class="glance">
      <div class="g"><b class="num" data-count="5">5</b><strong>Partner brands</strong><span>On the screens in this study, one template.</span></div>
      <div class="g"><b class="num" data-count="3">3</b><strong>Wallet types</strong><span>Master, fungible with vouchers, additive.</span></div>
      <div class="g"><b class="num" data-count="7">7</b><strong>Benefit states</strong><span>Each with its own message and action.</span></div>
      <div class="g"><b class="num">₹0</b><strong>The goal at checkout</strong><span>When the plan covers it, say so all the way.</span></div>
    </div>
    <div class="meta"><span>Role <b>UX / Product Design</b></span><span>Platform <b>Mobile · PWA and partner apps</b></span><span>Scope <b>Plans, usage, service pages, booking</b></span><span>Duration <b class="ph">[Add duration]</b></span></div>
  </div>
</section>

<!-- ============ 02 CONTEXT ============ -->
<section class="sec soft" id="story">
  <div class="wrap">
    <div class="head">
      {part("p02a", "A", "The member")}
      <h2 class="h2">₹63,000 of cover. <span class="mute">One <span class="hl">thyroid test</span>.</span></h2>
      <p class="sub">Meet Anurag. Their employer provides a health plan worth ₹63,000, and their doctor has just asked for a thyroid test. The test is covered and the money is there. All Anurag has to do is open the app and use it. This case study follows Anurag twice: through the experience as it was, and through the one I designed.</p>
    </div>
    <dl class="scn ap">
      <div><dt>Who</dt><strong>Anurag, 28, a plan member</strong></div>
      <div><dt>Plan</dt><strong>Corporate health plan, ₹63,000</strong></div>
      <div><dt>Family</dt><strong>Dependants on the same plan</strong></div>
      <div><dt>Task</dt><strong>Book a covered thyroid test</strong></div>
    </dl>
    <p class="fine center" style="margin-top:1rem">An illustrative member, built from the names, plans and amounts on the real screens. Not a research participant.</p>
  </div>
</section>

<!-- ============ 03 PROBLEM ============ -->
<section class="sec" id="problem">
  <div class="wrap">
    <div class="head">
      <h2 class="h2">Everything was in the app. <span class="mute">Nothing was in one place.</span></h2>
      <p class="sub">Anurag opens the app. Here's what they find, in the order they find it.</p>
    </div>
    {part("p03a", "A", "The screens as they were")}
    <div class="trio">
      <figure class="cf">
        {phone("before-home.png", "scroll", "Old homepage: plan card, quick actions, bookings, deals, doctors and lab offers", label="Old homepage, scrollable")}
        {callouts([("l", 28, "Plan is one card of many"), ("r", 58, "Offers, doctors, labs, content")])}
        <figcaption><b>A homepage doing every job</b><span>A catalogue of services, not a starting point.</span></figcaption>
      </figure>
      <figure class="cf">
        {phone("before-plan-overview.png", "scroll", "Old Plan Overview: a list of benefit names", label="Old Plan Overview, scrollable")}
        {callouts([("r", 13, "Coverage in another tab"), ("l", 44, "Names, no limits")])}
        <figcaption><b>Names, not answers</b><span>Is a thyroid test in there? Limits sit a tap deeper.</span></figcaption>
      </figure>
      <figure class="cf">
        {phone("before-usage.png", "scroll", "Old Usage Summary: one Total Credits pot with balance rings", label="Old Usage Summary, scrollable")}
        {callouts([("r", 47, "Whose balance?"), ("l", 68, "A number without rules")])}
        <figcaption><b>A number without its rules</b><span>₹10,000 left. For whom, and covering what?</span></figcaption>
      </figure>
    </div>
    <p class="pull">Three screens, three partial answers. <span class="hl">None got Anurag to a booking.</span></p>
    <p class="fine center" style="margin-top:1rem">Evidence note: drawn from the existing screens and the PRD. Research or analytics would be needed to show how much members struggled.</p>
    {part("p03b", "B", "Design objectives")}
    {rows([
        ("Where do I start?", "Start from the plan, not a catalogue of services."),
        ("What's left?", "Show balances per member, with money and visit counts kept apart."),
        ("Is this covered?", "Carry “using plan benefits” from the first listing to checkout."),
        ("For whom?", "Name the member at the point of booking."),
        ("And if it isn't?", "Give every unavailable state a reason and a next step."),
    ])}
  </div>
</section>

<!-- ============ 04 CONSTRAINTS ============ -->
<section class="sec soft" id="rules">
  <div class="wrap">
    <div class="head">
      {part("p04a", "A", "The rulebook")}
      <h2 class="h2">A benefit isn't a button. <span class="mute">It's a rulebook.</span></h2>
      <p class="sub">Reading the PRD changed the problem. Whether Anurag can book that test depends on four things a member should never have to think about.</p>
    </div>
    <div class="bento">
      <div class="card"><div class="vis"><span class="on">Red Hat Prime</span><span>Wellsure</span><span>eBH Prime</span><span>Quit Smoking</span></div><div><h3>Which plan</h3><p>A member can hold several plans from different partners. <b>Make the plan the first choice.</b></p></div></div>
      <div class="card"><div class="vis"><span class="on">Anurag · eligible</span><span>Spouse · eligible</span><span class="off">Parent · not covered</span></div><div><h3>Which person</h3><p>The same benefit can be open to one member and closed to another. <b>Carry the member into booking.</b></p></div></div>
      <div class="card"><div class="vis"><span>₹10,000 of ₹15,000</span><span>1 of 5 vouchers</span><span>Unlimited</span></div><div><h3>Which wallet</h3><p>Some benefits draw on credits in rupees, others on vouchers you count. <b>Never mix money and counts.</b></p></div></div>
      <div class="card"><div class="vis"><span>Exhausted</span><span>Expired</span><span>Waiting</span><span>Paused</span><span>Blocked</span><span class="on">Locked</span></div><div><h3>Which state</h3><p>Each state allows a different action, or none. <b>Explain the state, offer the route.</b></p></div></div>
    </div>
  </div>
</section>

<!-- ============ 05 DECISIONS ============ -->
<section class="sec" id="decisions" style="padding-bottom:0">
  <div class="wrap">
    <div class="head">
      <h2 class="h2">Three calls, <span class="mute">one thread: the plan comes first.</span></h2>
      <p class="sub">Keep scrolling. The phone follows Anurag through every decision, from the first card to a confirmed booking.</p>
    </div>
  </div>
  <div class="how" id="how">
    {"".join(step_parts)}
    <div class="how-stage wrap" aria-live="polite">
      <div class="hs-col">{steps_titles}</div>
      {stack([s for (_, _, s, _, _) in STEPS], "howDevice")}
      <div class="hs-col">{steps_bodies}</div>
      <div class="hs-meta"><span id="hsCount">01 / {len(STEPS):02d}</span><span class="hs-dots" id="hsDots">{steps_dots}</span></div>
    </div>
    <ol class="how-list wrap">{steps_mobile}</ol>
  </div>
</section>

<!-- ============ 06 JOURNEY ============ -->
<section class="sec soft" id="journey">
  <div class="wrap">
    <div class="head">
      {part("p06a", "A", "Step by step")}
      <h2 class="h2">From the first card <span class="mute">to a confirmed booking.</span></h2>
      <p class="sub">Seven screens. Hover the arrows, or swipe.</p>
    </div>
    <ol class="spine" id="spine">{"".join(f"<li>{t}</li>" for (_, _, t, _) in REEL)}</ol>
  </div>
  <div class="reel-wrap">
    <div class="reel" id="reel" tabindex="0" aria-label="Lab booking journey">{reel}</div>
    <div class="reel-btns"><button type="button" id="reelPrev" aria-label="Previous screen">←</button><button type="button" id="reelNext" aria-label="Next screen">→</button></div>
  </div>
  <div class="wrap">
    {part("p06b", "B", "When it isn't covered")}
    <div class="side">
      {phone("payment.png", "fit", "Payments screen with UPI, cards, netbanking and wallets")}
      <div>
        <h3 class="h3">What if the plan <span class="mute">doesn't cover it?</span></h3>
        <p>Then the same flow ends at payment, not at a dead end. A member who has used up a benefit can still book and pay, instead of meeting a grey button. The Doctors page follows the same pattern: video, in-clinic and instant consults, each tagged with the credits or vouchers it draws on.</p>
      </div>
    </div>
  </div>
</section>

<!-- ============ 07 STATES ============ -->
<section class="sec" id="states">
  <div class="wrap">
    <div class="head">
      {part("p07a", "A", "Seven states")}
      <h2 class="h2">Not every story <span class="mute">ends at ₹0.</span></h2>
      <p class="sub">The next member's benefit might be exhausted, expired or locked. Each state gets its own message and next step. Hover a state.</p>
    </div>
    <div class="st">
      <div>
        <div class="states" role="tablist" aria-label="Benefit state">
          <button type="button" role="tab" id="st-available" data-s="available" aria-selected="false">Available</button>
          <button type="button" role="tab" id="st-exhausted" data-s="exhausted" aria-selected="true">Exhausted</button>
          <button type="button" role="tab" id="st-expired" data-s="expired" aria-selected="false">Expired</button>
          <button type="button" role="tab" id="st-waiting" data-s="waiting" aria-selected="false">Waiting</button>
          <button type="button" role="tab" id="st-paused" data-s="paused" aria-selected="false">Paused</button>
          <button type="button" role="tab" id="st-blocked" data-s="blocked" aria-selected="false">Blocked</button>
          <button type="button" role="tab" id="st-locked" data-s="locked" aria-selected="false">Locked</button>
        </div>
        <p class="rulebox" id="stRule">Row greys out. Pay &amp; Book where the service allows it; contract-bound services like health checkups stay disabled.</p>
        <p class="fine" style="margin-top:.8rem">Rules summarised from the PRD. The phone is a simplified illustration, not a shipped screen.</p>
      </div>
      <div class="phone states-phone" role="tabpanel" aria-live="polite" aria-labelledby="st-exhausted"><div class="bezel"><div class="screen fit">{SBAR}<div class="mock">
        <div class="ttl">‹ &nbsp;Plan Details</div>
        <div class="bd">
          <div class="mplan"><div class="r"><b>Health Prime Plan</b><span class="pill ok" id="stCardPill" style="background:var(--app-white)">Active</span></div><small>Benefits for Anurag</small></div>
          <div class="mban warn" id="stBanner"><b>Balance used up</b><span>You can still book and pay yourself.</span></div>
          <div class="mben dim" id="stRow"><div><b>Lab tests</b><small id="stAmt">₹0 of ₹10,000 left</small></div><span class="pill warn" id="stPill">Exhausted</span></div>
          <div class="mben"><div><b>Doctor consultation</b><small>Video, in-clinic, instant</small></div><span style="color:var(--app-blue);font-weight:700">›</span></div>
          <div class="mbtn ghost" id="stBtn">Pay &amp; Book</div>
        </div>
      </div></div></div></div>
    </div>
    {part("p07b", "B", "Many partners")}
    <div class="head" style="margin-bottom:1.6rem"><p class="sub" style="margin-top:0">One template carries every partner's plan. Branding, benefit placement, quick actions, FAQs and videos change. The plan card, the member choice and where actions appear stay the same.</p></div>
    <div class="brands"><span>Red Hat</span><span>Credit Suisse</span><span>Bajaj Allianz</span><span>Wellsure</span><span>eBH Prime</span></div>
  </div>
</section>

<!-- ============ 08 IMPACT ============ -->
<section class="sec soft" id="impact">
  <div class="wrap">
    <div class="head">
      {part("p08a", "A", "Before and after")}
      <h2 class="h2">Same plan, same test. <span class="mute">A different journey.</span></h2>
      <p class="sub">Hover a question to see what changed.</p>
    </div>
    {rows([
        ("Where do I start?", "<s>A homepage of services, offers and content</s> → <b>Your Plans, with Manage and Utilize</b>"),
        ("What does my plan include?", "<s>A list of benefit names</s> → <b>Total value, quick actions, benefits with limits</b>"),
        ("What's left?", "<s>One pot of credits with rings</s> → <b>Credits and vouchers apart, per member</b>"),
        ("Is this test covered?", "<s>Found out at checkout</s> → <b>“Using plan benefits” from first card to cart</b>"),
        ("For whom?", "<s>Easy to lose between screens</s> → <b>“Booking for” with a Plan Member badge</b>"),
        ("What else can I use?", "<s>Not surfaced</s> → <b>A family checkup on the confirmation</b>"),
    ], "ba")}
    {part("p08b", "B", "What I'd measure")}
    <div class="measure">
      <div class="m"><span>Discovery</span><h3>Time to the right benefit</h3><p>From opening Your Plans to the service page that gets used.</p></div>
      <div class="m"><span>Completion</span><h3>Utilize to booking</h3><p>Share of Utilize taps that end in a confirmed booking.</p></div>
      <div class="m"><span>Covered bookings</span><h3>₹0 checkouts</h3><p>Bookings paid fully by plan benefits, against out of pocket.</p></div>
      <div class="m"><span>Family</span><h3>Dependant uptake</h3><p>Bookings started from the family card after a confirmation.</p></div>
      <div class="m"><span>Eligibility</span><h3>Fewer mismatches</h3><p>Bookings rejected for the wrong member or coverage.</p></div>
      <div class="m"><span>Support</span><h3>Fewer questions</h3><p>Tickets about balances, coverage or unavailable benefits.</p></div>
    </div>
    <p class="caveat"><b>[Add results]</b> These are the measures I'd track. The rows above show design changes, not proven outcomes.</p>
  </div>
</section>

<!-- ============ 09 LEARNED ============ -->
<section class="sec" id="learned">
  <div class="wrap">
    <div class="head">
      {part("p09a", "A", "Four lessons")}
      <h2 class="h2">Show the right thing <span class="mute">at the moment someone decides.</span></h2>
    </div>
    {rows([
        ("A balance is half an answer", "Members also need to know who it's for, what it covers and how much they can use, right where they choose."),
        ("Context that travels beats context you remember", "“Using plan benefits” on every screen did more than any overview page could."),
        ("Unavailable needs a reason", "Every closed path should say why, and point to the next step when there is one."),
        ("Fix the structure, let content vary", "One steady pattern lets five partners' plans feel like one product."),
    ])}
  </div>
</section>

<!-- ============ TAKEAWAY ============ -->
<section class="sec soft end" id="takeaway">
  <div class="wrap">
    <div class="app-icon">BF</div>
    <span class="badge"><i>BF</i>Utilisation · Bajaj Finserv Health</span>
    <h2 class="h2">A benefits page is only the beginning.</h2>
    <p class="sub">The real experience is everything between discovering a benefit and using it.</p>
    <a class="btn" href="#overview">Back to the top ↑</a>
  </div>
</section>

<footer class="wrap foot">
  <div class="foot-top">
    <p><b>Utilisation</b>A UX / product design case study</p>
    <div class="foot-links">
      <div><span>Sections</span><a href="#story">Story</a><a href="#problem">Problem</a><a href="#decisions">Decisions</a></div>
      <div><span>More</span><a href="#journey">Journey</a><a href="#impact">Impact</a><a href="#learned">Lessons</a></div>
    </div>
  </div>
  <p class="wordmark" aria-hidden="true">Benefits, <span>used.</span></p>
  <div class="foot-base"><span>Bajaj Finserv Health · Utilisation</span><span>Screens shown are from the product. Anurag is an illustrative member.</span></div>
</footer>

</main>

<script>
(function () {{
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (id) {{ return document.getElementById(id); }};

  // Screen swap inside a phone: the outgoing screen lifts away as the next slides up
  function swapTo(imgs, i) {{
    imgs.forEach(function (im, k) {{
      var was = im.classList.contains("is-on");
      im.classList.toggle("is-on", k === i);
      im.classList.toggle("is-out", was && k !== i);
      if (!was && k !== i) im.classList.remove("is-out");
    }});
  }}

  // One scroll loop drives the hero, the how-it-works sequence, the rail and the progress bars
  var hero = document.querySelector(".hero");
  var how = $("how"), howImgs = document.querySelectorAll("#howDevice img"), titles = document.querySelectorAll(".hs-t"), bodies = document.querySelectorAll(".hs-b"), dots = document.querySelectorAll("#hsDots i");
  var stepNow = 0, nSteps = howImgs.length;
  var rail = $("srail"), railItems = rail.querySelectorAll(".s");
  var secs = Array.prototype.map.call(railItems, function (li) {{ return document.getElementById(li.dataset.sec); }});
  var navLinks = document.querySelectorAll(".bar nav a");
  var ticking = false;

  function setStep(i) {{
    if (i === stepNow) return;
    var prev = stepNow; stepNow = i;
    swapTo(Array.prototype.slice.call(howImgs), i);
    [titles, bodies].forEach(function (set) {{
      set.forEach(function (el, k) {{ el.classList.toggle("is-on", k === i); el.classList.toggle("is-out", k === prev && k !== i); }});
    }});
    dots.forEach(function (d, k) {{ d.classList.toggle("is-on", k === i); d.classList.toggle("done", k < i); }});
    $("hsCount").textContent = String(i + 1).padStart(2, "0") + " / " + String(nSteps).padStart(2, "0");
  }}

  function frame() {{
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY, docH = document.documentElement.scrollHeight - vh;
    var read = docH > 0 ? Math.min(1, y / docH) : 0;
    $("prog").style.transform = "scaleX(" + read.toFixed(4) + ")";
    $("readBar").style.transform = "scaleX(" + read.toFixed(4) + ")";
    $("readPct").textContent = Math.round(read * 100) + "%";

    if (!reduce) {{
      var hr = hero.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, -hr.top / (hr.height - vh)));
      hero.style.setProperty("--p", p.toFixed(4));

      var r = how.getBoundingClientRect();
      if (window.getComputedStyle(how.querySelector(".how-stage")).display !== "none") {{
        var q = Math.max(0, Math.min(.9999, -r.top / (r.height - vh)));
        setStep(Math.floor(q * nSteps));
      }}
    }}

    // rail: current section opens to show its parts
    var line = vh * 0.35, idx = 0;
    secs.forEach(function (sec, k) {{ if (sec && sec.getBoundingClientRect().top <= line) idx = k; }});
    railItems.forEach(function (li, k) {{ li.classList.toggle("on", k === idx); li.classList.toggle("done", k < idx); }});
    var sec = secs[idx], pid = null;
    var parts = railItems[idx].querySelectorAll(".sparts a");
    parts.forEach(function (a) {{
      var t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      var top = t.classList.contains("hs-anchor") ? how.getBoundingClientRect().top + (+t.dataset.step / nSteps) * (how.offsetHeight - vh) : t.getBoundingClientRect().top;
      if (pid === null || top <= vh * 0.5) pid = a.getAttribute("href");
    }});
    parts.forEach(function (a) {{ a.classList.toggle("on", a.getAttribute("href") === pid); }});
    navLinks.forEach(function (a) {{ a.classList.toggle("on", a.getAttribute("href") === "#" + sec.id); }});
  }}
  window.addEventListener("scroll", function () {{ if (!ticking) {{ ticking = true; requestAnimationFrame(frame); }} }}, {{ passive: true }});
  window.addEventListener("resize", frame);
  frame();

  // Rail links into the sticky sequence land on their step
  document.querySelectorAll('.sparts a[href^="#p05"]').forEach(function (a) {{
    a.addEventListener("click", function (e) {{
      var t = document.querySelector(a.getAttribute("href"));
      if (!t || window.getComputedStyle(how.querySelector(".how-stage")).display === "none") return;
      e.preventDefault();
      var vh = window.innerHeight;
      var y = how.getBoundingClientRect().top + window.scrollY + ((+t.dataset.step + .5) / nSteps) * (how.offsetHeight - vh);
      window.scrollTo({{ top: y, behavior: reduce ? "auto" : "smooth" }});
    }});
  }});

  // FAQ-style rows: hover and focus open them in CSS; a tap toggles them
  document.querySelectorAll(".row").forEach(function (row) {{
    row.addEventListener("click", function () {{ if (!fine) row.classList.toggle("open"); }});
    row.addEventListener("keydown", function (e) {{ if (e.key === "Enter" || e.key === " ") {{ e.preventDefault(); row.classList.toggle("open"); }} }});
  }});

  // Journey reel: the centred screen is in focus, the step pills follow, arrows glide on hover
  var reel = $("reel"), figs = reel.querySelectorAll(".rf"), spine = document.querySelectorAll("#spine li");
  function reelSync() {{
    var c = reel.getBoundingClientRect().left + reel.clientWidth / 2, best = 0, bd = 1e9;
    figs.forEach(function (f, k) {{ var r = f.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - c); if (d < bd) {{ bd = d; best = k; }} }});
    figs.forEach(function (f, k) {{ f.classList.toggle("is-center", k === best); }});
    spine.forEach(function (li, k) {{ li.classList.toggle("on", k <= best); }});
  }}
  reel.addEventListener("scroll", function () {{ requestAnimationFrame(reelSync); }}, {{ passive: true }});
  reelSync();
  var glide = 0, raf = null;
  function tick() {{ reel.scrollLeft += glide; raf = glide ? requestAnimationFrame(tick) : null; }}
  [["reelPrev", -1], ["reelNext", 1]].forEach(function (a) {{
    var btn = $(a[0]);
    btn.addEventListener("click", function () {{ reel.scrollBy({{ left: a[1] * 272, behavior: reduce ? "auto" : "smooth" }}); }});
    if (reduce || !fine) return;
    btn.addEventListener("mouseenter", function () {{ reel.style.scrollSnapType = "none"; glide = a[1] * 4; if (!raf) raf = requestAnimationFrame(tick); }});
    btn.addEventListener("mouseleave", function () {{ glide = 0; reel.style.scrollSnapType = ""; }});
  }});

  if (!reduce && fine) {{
    // Phones tilt toward the cursor
    document.querySelectorAll(".cf .phone, .side .phone, .states-phone, .rf .phone").forEach(function (ph) {{
      ph.addEventListener("pointermove", function (e) {{
        var r = ph.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, yy = (e.clientY - r.top) / r.height - .5;
        ph.style.transform = "perspective(1000px) rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-yy * 8).toFixed(2) + "deg) translateY(-8px)";
        ph.classList.add("is-tilt");
      }});
      ph.addEventListener("pointerleave", function () {{ ph.style.transform = ""; ph.classList.remove("is-tilt"); }});
    }});
    // Long screens play themselves on hover
    document.querySelectorAll(".screen.scroll").forEach(function (sc) {{
      var run = false, last = 0;
      function step(t) {{
        if (!run) return;
        var dt = last ? Math.min(48, t - last) : 16; last = t;
        if (sc.scrollTop < sc.scrollHeight - sc.clientHeight - 1) {{ sc.scrollTop += dt * 0.09; requestAnimationFrame(step); }}
      }}
      sc.addEventListener("mouseenter", function () {{ run = true; last = 0; setTimeout(function () {{ if (run) requestAnimationFrame(step); }}, 350); }});
      sc.addEventListener("mouseleave", function () {{ run = false; }});
      sc.addEventListener("wheel", function () {{ run = false; }}, {{ passive: true }});
    }});
  }}

  // Numbers count up once they come into view
  if (!reduce && "IntersectionObserver" in window) {{
    var cio = new IntersectionObserver(function (es) {{
      es.forEach(function (e) {{
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, target = +el.dataset.count, t0 = null;
        (function stepN(t) {{ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(stepN); }})(performance.now());
      }});
    }}, {{ threshold: .6 }});
    document.querySelectorAll("[data-count]").forEach(function (el) {{ cio.observe(el); }});
  }}

  // Benefit state explorer: rules summarised from the PRD, copy illustrative
  var S = {{
    available: {{ card: ["Active", "ok"], tone: "ok", title: "Ready to use", msg: "Covered for Anurag.", amt: "₹10,000 of ₹10,000 left", pill: ["Book", "ok"], btn: ["Book test", ""], dim: false,
      rule: "Tap opens the service page with Anurag already selected as the member." }},
    exhausted: {{ card: ["Active", "ok"], tone: "warn", title: "Balance used up", msg: "You can still book and pay yourself.", amt: "₹0 of ₹10,000 left", pill: ["Exhausted", "warn"], btn: ["Pay & Book", "ghost"], dim: true,
      rule: "Row greys out. Pay & Book where the service allows it; contract-bound services like health checkups stay disabled." }},
    expired: {{ card: ["Expired", "warn"], tone: "warn", title: "Policy expired", msg: "Consults and lab tests can still be paid for.", amt: "Expired", pill: ["Expired", "warn"], btn: ["Pay & Book", "ghost"], dim: true,
      rule: "Pay & Book for consults and labs only. Reimbursement claims stay open from quick actions during the grace period." }},
    waiting: {{ card: ["Active", "ok"], tone: "info", title: "Waiting period", msg: "Available to you in 12 days.", amt: "Starts soon", pill: ["Waiting", "info"], btn: ["Not yet available", "off"], dim: true,
      rule: "A message gives the days left. No booking until the period ends." }},
    paused: {{ card: ["Paused", "info"], tone: "info", title: "Policy paused", msg: "Upload pending documents to resume.", amt: "On hold", pill: ["Paused", "info"], btn: ["Pay & Book", "ghost"], dim: true,
      rule: "Upload documents leads to Healthpay. Meanwhile Pay & Book is open for every member." }},
    blocked: {{ card: ["Blocked", "stop"], tone: "stop", title: "Policy blocked", msg: "Benefits can't be used right now.", amt: "Not usable", pill: ["Blocked", "stop"], btn: ["Unavailable", "off"], dim: true,
      rule: "Nothing can be used and no claims raised until the status changes." }},
    locked: {{ card: ["Active", "ok"], tone: "info", title: "Locked benefit", msg: "Upload hospital documents to unlock ₹5,000.", amt: "₹5,000 to unlock", pill: ["Locked", "info"], btn: ["Unlock", ""], dim: false,
      rule: "Tap opens opt-in, a document upload, or an explanation of the trigger, depending on the product." }}
  }};
  var tabs = document.querySelectorAll(".states button"), panel = document.querySelector('[role="tabpanel"]'), mockBody = document.querySelector(".mock .bd"), cur = "exhausted";
  function show(k) {{
    if (k === cur) return; cur = k;
    var s = S[k];
    if (!reduce) {{ mockBody.classList.remove("swap"); void mockBody.offsetWidth; mockBody.classList.add("swap"); }}
    $("stCardPill").textContent = s.card[0]; $("stCardPill").className = "pill " + s.card[1];
    var b = $("stBanner"); b.className = "mban " + s.tone; b.firstChild.textContent = s.title; b.lastChild.textContent = s.msg;
    $("stAmt").textContent = s.amt;
    $("stPill").textContent = s.pill[0]; $("stPill").className = "pill " + s.pill[1];
    $("stRow").className = "mben" + (s.dim ? " dim" : "");
    $("stBtn").textContent = s.btn[0]; $("stBtn").className = "mbtn " + s.btn[1];
    $("stRule").textContent = s.rule;
    panel.setAttribute("aria-labelledby", "st-" + k);
    tabs.forEach(function (t) {{ t.setAttribute("aria-selected", t.dataset.s === k ? "true" : "false"); }});
  }}
  tabs.forEach(function (t) {{ ["mouseenter", "focus", "click"].forEach(function (ev) {{ t.addEventListener(ev, function () {{ show(t.dataset.s); }}); }}); }});
}})();
</script>
'''

open(OUT, "w", encoding="utf-8").write(PAGE)
print("wrote", OUT, len(PAGE), "bytes")
