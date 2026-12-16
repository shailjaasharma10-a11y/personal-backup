#!/usr/bin/env python3
"""Generates the .dc.html artboards for the WorkPerks HR portal design canvas.

One source for the shared Carbon foundation so all nine artboards stay
identical where they should be. Every token value here is lifted from the
installed @carbon packages, not eyeballed:

  type      @carbon/type      label-01, body-01, heading-01..06
  spacing   @carbon/layout    spacing-01..13 (2/4/8/12/16/24/32/40/48px)
  color     @carbon/themes    g10 theme
  shell     @carbon/styles    header 48px, side nav 256px, link 32px
  button    @carbon/styles    height 48/32, padding-inline 15px / 63px
  tag       @carbon/styles    height 24px, radius 16px

Theme note: g10, not white. In the white theme every surface is #ffffff and
layers are grey, so a dense admin page reads as one flat sheet with hairlines
drawn on it. g10 inverts that — the page is grey and content surfaces are
white — which is why Carbon uses it for exactly this kind of tooling. It is
the difference between depth and no depth, and it costs nothing.

Screen surfaces carry no API vocabulary. Endpoint paths, field names and
module flags describe how a screen is fed, not what an HR admin does with it;
those belong in the canvas margin (see canvas.json annotations), where a
reader can weigh them without them being furniture on the product.
"""

import pathlib

OUT = pathlib.Path(__file__).parent

CSS = """
    /* ===== Material 3 · light scheme, blue seed =====
       Tokens, type scale and component specs are taken verbatim from the
       Recognition frontend (Recognition-Demo1) so the HR portal and the
       employee-facing product are visibly one system. That file is the
       source of truth and is not modified. */
    :root{
      --primary:#0b57d0; --on-primary:#ffffff;
      --primary-container:#d3e3fd; --on-primary-container:#041e49;
      --secondary-container:#e3e9f4; --on-secondary-container:#1a1c1e;
      --surface:#ffffff;
      --surface-dim:#f0f4f9;
      --sc-low:#f8fafd; --sc:#f2f5f9; --sc-high:#eceff4; --sc-highest:#e6eaf0;
      --on-surface:#1f1f1f; --on-surface-var:#5f6368;
      --outline:#747775; --outline-var:#e1e3e6;
      --error:#b3261e; --error-container:#fce8e6; --on-error-container:#601410;
      --ok:#146c2e; --ok-container:#e6f4ea;
      --warn:#a8560c; --warn-container:#fef7e0;
      --tert:#5b3ea8; --tert-container:#efe7fb;
      --rail:244px; --bar:64px;

      /* Aliases so the artboard bodies, written against the earlier Carbon
         names, resolve to M3 tokens without touching a single page. */
      --int: var(--primary);
      --layer: var(--surface);
      --layer-2: var(--sc-low);
      --layer-accent: var(--sc-high);
      --bs: var(--outline-var);
      --bs1: var(--outline-var);
      --bstrong: var(--outline);
      --tx: var(--on-surface);
      --tx2: var(--on-surface-var);
      --txh: var(--on-surface-var);
      --err: var(--error);
      --bg: var(--sc-low);
    }
    *{box-sizing:border-box}
    body{margin:0;background:var(--sc-low);color:var(--on-surface);
      font-family:Roboto,'Helvetica Neue',Arial,sans-serif;font-size:14px;line-height:20px;
      letter-spacing:.1px;-webkit-font-smoothing:antialiased}
    a{color:var(--primary);text-decoration:none}
    a:hover{text-decoration:underline}
    h1,h2,h3,p{margin:0}
    table{width:100%;border-collapse:collapse}
    .mono{font-family:'Roboto Mono',monospace;font-variant-numeric:tabular-nums;letter-spacing:0}
    .num{font-variant-numeric:tabular-nums}

    /* ===== M3 type scale ===== */
    .t-h06{font-size:36px;line-height:44px;font-weight:400;letter-spacing:0}   /* display-small */
    .t-h05{font-size:28px;line-height:36px;font-weight:400;letter-spacing:0}   /* headline-medium */
    .t-h04{font-size:24px;line-height:32px;font-weight:400;letter-spacing:0}   /* headline-small */
    .t-h03{font-size:16px;line-height:24px;font-weight:500;letter-spacing:.15px} /* title-medium */
    .t-h02{font-size:16px;line-height:24px;font-weight:500;letter-spacing:.15px}
    .t-h01{font-size:14px;line-height:20px;font-weight:500;letter-spacing:.1px}  /* title-small */
    .t-body{font-size:14px;line-height:20px;letter-spacing:.25px}               /* body-medium */
    .t-label{font-size:12px;line-height:16px;font-weight:500;letter-spacing:.5px} /* label-medium */
    .t-helper{font-size:12px;line-height:16px;letter-spacing:.4px;color:var(--on-surface-var)}

    /* ===== app bar — M3 is light, not a dark product bar ===== */
    .hdr{height:var(--bar);background:var(--sc-low);display:flex;align-items:center;
         gap:8px;padding:0 16px;flex:none}
    .hdr-name{display:flex;align-items:center;gap:12px}
    .hdr-name .m{width:32px;height:32px;border-radius:8px;background:var(--primary);color:#fff;
                 display:grid;place-items:center;font-size:15px;font-weight:500;flex:none}
    .hdr-name b{font-size:20px;font-weight:400;letter-spacing:0;color:var(--on-surface)}
    .hdr-name span{font-size:13px;color:var(--on-surface-var)}
    .hdr-right{margin-left:auto;display:flex;align-items:center;gap:4px}
    .hdr-btn{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
             color:var(--on-surface-var);position:relative}
    .hdr-btn:hover{background:var(--sc-high)}
    .badge{position:absolute;top:6px;right:6px;min-width:16px;height:16px;border-radius:8px;
           background:var(--error);color:#fff;font-size:10px;font-weight:500;
           display:grid;place-items:center;padding:0 4px}
    .avatar{width:32px;height:32px;border-radius:50%;background:var(--primary-container);
            color:var(--on-primary-container);display:grid;place-items:center;
            font-size:13px;font-weight:500;margin-left:8px}

    /* ===== navigation drawer ===== */
    .shell{display:flex;align-items:stretch;min-height:calc(100vh - var(--bar))}
    .nav{width:var(--rail);flex:0 0 var(--rail);background:var(--sc-low);padding:8px 12px 40px}
    .nav-i{display:flex;align-items:center;gap:12px;height:48px;padding:0 16px 0 20px;
           border-radius:24px;font-size:14px;font-weight:500;color:var(--on-surface-var);
           margin-bottom:2px}
    .nav-i:hover{background:var(--sc-high)}
    .nav-i.on{background:var(--primary-container);color:var(--on-primary-container)}
    .nav-i span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .nav-i .ct{flex:none;min-width:20px;height:20px;padding:0 6px;border-radius:10px;
               background:var(--sc-highest);color:var(--on-surface-var);font-size:11px;
               font-weight:500;display:grid;place-items:center}
    .nav-i.on .ct{background:var(--primary);color:#fff}
    .nav-h{padding:16px 16px 8px;font-size:11px;line-height:16px;font-weight:500;
           letter-spacing:.6px;text-transform:uppercase;color:var(--on-surface-var)}

    /* ===== main — content sits on a white rounded page over the tinted app ===== */
    .main{flex:1;min-width:0;padding:8px 28px 40px;background:var(--sc-low)}
    .page{background:var(--surface);border-radius:24px;padding:36px 40px 56px;
          max-width:1180px;margin:0 auto;width:100%}

    /* ===== buttons ===== */
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;
         padding:0 24px;border-radius:20px;font-size:14px;font-weight:500;letter-spacing:.1px;
         border:1px solid transparent}
    .btn-sm{height:32px;padding:0 16px;font-size:13px}
    .btn-p{background:var(--primary);color:#fff}
    .btn-t{background:var(--surface);border-color:var(--outline);color:var(--primary)}
    .btn-g{color:var(--primary);padding:0 12px}
    .btn-d{background:var(--error);color:#fff}
    .btn-dis{background:rgba(31,31,31,.12);color:rgba(31,31,31,.38)}

    /* ===== chips ===== */
    .tag{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:8px;
         font-size:11px;line-height:16px;font-weight:500;letter-spacing:.4px;white-space:nowrap;
         background:var(--sc-high);color:var(--on-surface-var)}
    .tag-blue{background:var(--primary-container);color:var(--on-primary-container)}
    .tag-green{background:var(--ok-container);color:var(--ok)}
    .tag-red{background:var(--error-container);color:var(--on-error-container)}
    .tag-mag{background:var(--tert-container);color:var(--tert)}

    /* ===== banners ===== */
    .note{display:flex;gap:16px;padding:16px 20px;border-radius:16px;align-items:flex-start}
    .note-warn{background:var(--warn-container);color:#4d3000}
    .note-info{background:var(--primary-container);color:var(--on-primary-container)}
    .note-err{background:var(--error-container);color:var(--on-error-container)}
    .note-ok{background:var(--ok-container);color:#0b3d1b}

    /* ===== data table ===== */
    .dt{background:var(--surface);border:1px solid var(--outline-var);border-radius:16px;
        overflow:hidden}
    .dt th{text-align:left;font-size:12px;line-height:16px;font-weight:500;letter-spacing:.5px;
           color:var(--on-surface-var);padding:16px;border-bottom:1px solid var(--outline-var);
           background:var(--surface)}
    .dt td{padding:14px 16px;border-bottom:1px solid var(--outline-var);font-size:14px;
           line-height:20px;vertical-align:middle;background:var(--surface)}
    .dt tbody tr:last-child td{border-bottom:0}
    .dt tr.sel td{background:var(--primary-container)}
    /* A primary-container chip on a primary-container row is invisible.
       Inside a selected row, chips step up to the plain surface. */
    .dt tr.sel .tag-blue{background:var(--surface);color:var(--on-primary-container)}
    .dt tr.sel .tag{background:var(--surface);color:var(--on-surface-var)}
    .dt tr.dis td{background:var(--sc-low);color:var(--on-surface-var)}
    .dt .act{text-align:right;white-space:nowrap}
    .tb{display:flex;align-items:center;gap:8px;height:56px;padding:0 16px;
        background:var(--surface);border-bottom:1px solid var(--outline-var);flex-wrap:nowrap}
    .tb .sp{margin-left:auto}
    .tb .search{display:flex;align-items:center;gap:8px;height:40px;padding:0 16px;
                border-radius:20px;background:var(--sc-high);color:var(--on-surface-var);
                width:220px;flex-shrink:0}

    /* ===== checkbox ===== */
    .cb{width:18px;height:18px;border:2px solid var(--outline);border-radius:2px;
        display:inline-grid;place-items:center;flex-shrink:0}
    .cb.on{background:var(--primary);border-color:var(--primary)}
    .cb.off{border-color:var(--outline-var);background:var(--sc-high)}

    /* ===== text field (M3 filled) ===== */
    .fld{margin-bottom:24px;max-width:320px}
    .fld label{display:block;font-size:12px;line-height:16px;font-weight:500;letter-spacing:.5px;
               color:var(--on-surface-var);margin-bottom:8px}
    .fld .in{height:56px;background:var(--sc-high);border:none;border-radius:8px 8px 0 0;
             border-bottom:1px solid var(--outline);padding:0 16px;display:flex;
             align-items:center;justify-content:space-between;font-size:16px;letter-spacing:.15px}
    .fld .hint{font-size:12px;line-height:16px;letter-spacing:.4px;
               color:var(--on-surface-var);margin-top:6px}

    /* ===== surfaces ===== */
    .card{background:var(--surface);border:1px solid var(--outline-var);border-radius:16px;
          overflow:hidden}
    .tile{background:var(--sc-low);border-radius:16px;padding:20px}
    .lock{display:flex;gap:12px;padding:16px 20px;background:var(--sc-low);border-radius:16px;
          margin-bottom:8px;align-items:flex-start}
    .sec{margin-bottom:40px}
    .sec-h{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px}
    .metric{min-height:150px;display:flex;flex-direction:column;justify-content:space-between}
    .bar{height:8px;border-radius:4px;background:var(--sc-highest);overflow:hidden}
    .bar > i{display:block;height:8px;border-radius:4px;background:var(--primary)}
"""

ICONS = {
    "home": '<rect x="1.5" y="1.5" width="5" height="5"/><rect x="9.5" y="1.5" width="5" height="5"/><rect x="1.5" y="9.5" width="5" height="5"/><rect x="9.5" y="9.5" width="5" height="5"/>',
    "approvals": '<path d="M2.5 8.5 6 12l7.5-8"/>',
    "rewards": '<path d="M4 2h8v4a4 4 0 0 1-8 0V2Z"/><path d="M6.5 10v2.5h3V10"/><path d="M4.5 14.5h7"/>',
    "budgets": '<rect x="1.5" y="3.5" width="13" height="9"/><circle cx="8" cy="8" r="2"/>',
    "flexi": '<path d="M1.5 4.5h13v9h-13z"/><path d="M1.5 7.5h13"/><path d="M10.5 10.5h2"/>',
    "people": '<circle cx="6" cy="5.5" r="2.5"/><path d="M1.5 14c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"/><path d="M11 3.5a2.5 2.5 0 0 1 0 4.8"/><path d="M12.5 10.5c1.3.6 2 1.8 2 3.5"/>',
    "reports": '<path d="M1.5 13.5h13"/><path d="M2.5 10.5 6 6l3 3 4.5-6"/>',
    "setup": '<circle cx="8" cy="8" r="2.5"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>',
}

# Nav is gated twice: by the module switches and by the flat permission list,
# never by a role name. That gating is invisible by design — a module that is
# off is absent, and there is no greyed-out state to draw. So the nav shows what
# an admin sees: the destination, and a count where a count means work waiting.
# The gating rule is documented in the canvas margin, not printed in the rail.
NAV = [
    ("home", "Home", ""),
    ("approvals", "Approvals", "3"),
    ("rewards", "Rewards", ""),
    ("budgets", "Budgets", ""),
    ("flexi", "Flexi", ""),
    ("people", "People", ""),
    ("reports", "Reports", ""),
    ("setup", "Setup", ""),
]


def nav(active):
    rows = []
    for key, label, count in NAV:
        on = " on" if key == active else ""
        gate = f'<span class="ct t-helper">{count}</span>' if count else ""
        rows.append(
            f'      <div class="nav-i{on}">\n'
            f'        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" '
            f'stroke="currentColor" stroke-width="1.2">{ICONS[key]}</svg>\n'
            f"        <span>{label}</span>{gate}\n"
            f"      </div>"
        )
    return "\n".join(rows)


def page_head(title, lede, action=""):
    """Title, one human sentence, and the page's primary action if it has one.

    The cadence chips this used to carry ("Opened daily", "Set up once") were
    lifted from the requirements document. They classify the screen for a
    reader of the spec; they mean nothing to someone using the product, so
    they are gone from the surface.
    """
    act = f'\n        <div style="flex-shrink: 0">{action}</div>' if action else ""
    return f"""      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 32px; margin-bottom: 32px">
        <div style="max-width: 620px">
          <h1 class="t-h05">{title}</h1>
          <p class="t-body" style="color: var(--tx2); margin-top: 8px">{lede}</p>
        </div>{act}
      </div>"""


TEMPLATE = """<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&family=Roboto+Mono:wght@400&display=swap">
  <style>{css}
  </style>
</helmet>
<div style="--primary: {{{{accent}}}}">
  <div class="hdr">
    <div class="hdr-name">
      <div class="m">A</div>
      <b>Acme Corp</b><span>People rewards</span>
    </div>
    <div class="hdr-right">
      <div class="hdr-btn"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3a4 4 0 0 0-4 4v3l-1.5 3h11L14 10V7a4 4 0 0 0-4-4Z"/><path d="M8 15a2 2 0 0 0 4 0"/></svg><span class="badge">3</span></div>
      <div class="avatar">AR</div>
    </div>
  </div>
  <div class="shell">
    <nav class="nav">
{nav}
    </nav>
    <main class="main">
      <div class="page">
{body}
      </div>
    </main>
  </div>
</div>
</x-dc>
<script data-dc-script data-props='{{"accent":{{"editor":"color","default":"#0b57d0","options":["#0b57d0","#146c2e","#5b3ea8","#a8560c"],"section":"Brand"}}}}'>
class Component extends DCLogic {{
  renderVals() {{
    return {{ accent: this.props.accent ?? '#0b57d0' }};
  }}
}}
</script>
</body>
</html>
"""


def write(filename, active, body):
    (OUT / filename).write_text(
        TEMPLATE.format(css=CSS, nav=nav(active), body=body), encoding="utf-8"
    )
    print("wrote", filename)
