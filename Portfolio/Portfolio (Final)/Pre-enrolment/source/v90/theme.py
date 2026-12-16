# v90 · the theme as a transform. The page's stylesheets were written for a light cream-and-teal theme, with colours
# set directly in hundreds of rules. Rather than overriding them one by one, the build rewrites every colour by the
# role it plays in its rule, so the whole page moves to the new tokens (theme.css) consistently:
#   backgrounds: light surfaces → navy surfaces; small solid teal/green fills (active tabs, pins, tags) → the lime
#                accent, and white text in the same rule → dark ink; teal inside gradients (bands, hero) → deep navy;
#                pale green/mint fills → a lime tint
#   text and lines: dark ink → light ink; dark-teal hairlines and shadows → light hairlines and black shadows
import re

def _rgb(c):
    c = c.strip()
    if c.startswith("#"):
        h = c[1:]
        if len(h) == 3: h = "".join(x * 2 for x in h)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    m = re.match(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", c)
    return tuple(int(x) for x in m.groups()) if m else None

def _lum(c):
    r = _rgb(c)
    if not r: return None
    f = lambda v: (v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(r[0]) + .7152 * f(r[1]) + .0722 * f(r[2])

HEX = r"#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b"
TEALISH = {(21, 61, 61), (16, 32, 31), (30, 79, 76), (46, 107, 94), (43, 106, 95), (13, 107, 102), (10, 30, 30), (21, 33, 33), (44, 86, 86)}
GREENS = {(65, 118, 42), (58, 107, 31), (47, 88, 25), (44, 86, 26), (47, 107, 30)}

def _bg_value(v, solid):
    grad = "gradient" in v
    def hx(m):
        c = m.group(0); r = _rgb(c); L = _lum(c)
        if grad: return "var(--t-surf)" if L > .5 else "var(--t-bg2)"
        if r in TEALISH or r in GREENS: return "var(--t-acc)"
        if L > .82: return "var(--t-surf)"
        if L > .45: return "var(--t-tint)"
        return "var(--t-surf2)"
    v = re.sub(HEX, hx, v)
    def rg(m):
        r = tuple(int(x) for x in m.group(1, 2, 3)); a = float(m.group(4))
        if r == (255, 255, 255) or r == (250, 247, 242): return f"rgba(16, 23, 58, {a})" if a >= .5 else f"rgba(238, 240, 250, {round(a * .8, 3)})"
        if r in TEALISH: return f"rgba(238, 240, 250, {round(min(a, .3) * .5, 3)})" if not grad else f"rgba(7, 11, 31, {a})"
        if r in {(182, 222, 166), (159, 208, 181)}: return f"rgba(212, 245, 106, {round(a * .5, 3)})"
        return m.group(0)
    v = re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)", rg, v)
    if grad:
        v = v.replace("var(--teal-2)", "var(--t-bg2)").replace("var(--teal)", "var(--t-bg2)").replace("var(--ink)", "var(--t-bg2)")
    elif solid:
        v = re.sub(r"var\(--(teal|ink|green)\)", "var(--t-acc)", v)
        v = re.sub(r"var\(--(mint|mint-2)\)", "var(--t-tint)", v)
    return v

def _ink_value(v):
    def hx(m):
        c = m.group(0); L = _lum(c); r = _rgb(c)
        if r in GREENS: return "var(--t-acc)"
        if L < .06: return "var(--t-fg)"
        if L < .35: return "var(--t-fg2)"
        return c
    v = re.sub(HEX, hx, v)
    def rg(m):
        r = tuple(int(x) for x in m.group(1, 2, 3)); a = float(m.group(4))
        if r in TEALISH: return f"rgba(238, 240, 250, {a})"
        return m.group(0)
    return re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)", rg, v)

def _line_value(v):
    def rg(m):
        r = tuple(int(x) for x in m.group(1, 2, 3)); a = float(m.group(4))
        if r in TEALISH and a >= .3: return f"rgba(0, 0, 0, {min(1, round(a * 1.4, 3))})"
        if r in TEALISH: return f"rgba(238, 240, 250, {a})"
        if r in {(250, 247, 242)}: return f"rgba(7, 11, 31, {a})"
        return m.group(0)
    v = re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)", rg, v)
    def hx(m):
        c = m.group(0); L = _lum(c); r = _rgb(c)
        if r == (255, 255, 255): return "var(--t-bg)"
        if r in TEALISH: return "var(--t-fg)"
        if r in GREENS: return "var(--t-acc)"
        if L > .5: return "var(--t-line-s)"
        return c
    return re.sub(HEX, hx, v)

DECL = re.compile(r"(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+)")

def _rule(body):
    decls = DECL.findall(body)
    props = {p for p, _ in decls}
    acc = any(p in ("background", "background-color") and re.fullmatch(r"\s*(var\(--(teal|ink|green)\)|#153D3D|#41762A)\s*(!important)?\s*", v, re.I) for p, v in decls)
    def sub(m):
        p, v = m.group(1), m.group(2)
        if p.startswith("--"): return m.group(0)
        if p in ("background", "background-color", "background-image"):
            nv = _bg_value(v, solid="gradient" not in v and "url(" not in v)
        elif p in ("color", "fill", "stroke", "caret-color", "text-decoration-color", "-webkit-text-fill-color"):
            if acc and p == "color" and re.match(r"\s*(#fff\b|#ffffff\b|white\b|var\(--card\))", v, re.I): nv = "var(--t-on-acc)" + (" !important" if "!important" in v else "")
            elif acc and p == "color" and re.match(r"\s*var\(--(mint|mint-2)\)", v): nv = "var(--t-on-acc)" + (" !important" if "!important" in v else "")
            else: nv = _ink_value(v)
        elif p in ("border", "border-top", "border-bottom", "border-left", "border-right", "border-color", "border-top-color", "border-bottom-color", "border-left-color", "border-right-color", "outline", "outline-color", "box-shadow", "text-shadow", "filter"):
            nv = _line_value(v)
        else:
            return m.group(0)
        return f"{p}: {nv}"
    return DECL.sub(sub, body)

def retheme(css):
    # rewrite each rule body; selectors and at-rule preludes are left alone
    return re.sub(r"\{([^{}]*)\}", lambda m: "{" + _rule(m.group(1)) + "}", css)
