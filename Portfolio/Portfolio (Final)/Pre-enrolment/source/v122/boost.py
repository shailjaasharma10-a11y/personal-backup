# v106: the older layers win with `html body X:not(#g-x):not(#g-y)` and !important. boost() lets v106.css be written
# plainly: every selector gains three ID-weight :not()s (before any pseudo-element) and every declaration gains
# !important. @keyframes bodies are left alone. A rule whose selector starts with `~` is emitted unboosted (so JS
# inline styles and later states can still win), with the `~` removed.
import re as _re

def _boost_sel(sel):
    out = []
    parts, depth, cur = [], 0, ""
    for ch in sel:
        if ch == "(": depth += 1
        elif ch == ")": depth -= 1
        if ch == "," and depth == 0: parts.append(cur); cur = ""
        else: cur += ch
    parts.append(cur)
    for part in parts:
        p = part.strip()
        if not p: continue
        m = _re.search(r"(::?(before|after|placeholder|marker|selection|-webkit-[a-z-]+))\s*$", p)
        pe = ""
        if m: pe, p = m.group(1), p[:m.start()]
        out.append(p + ":not(#z1):not(#z2):not(#z3)" + pe)
    return ", ".join(out)

def _boost_decls(body):
    ds = []
    for d in _re.split(r";(?![^(]*\))", body):
        d = d.strip()
        if not d: continue
        if "!important" not in d and not d.startswith("--"): d += " !important"
        ds.append(d)
    return "; ".join(ds) + ";"

def boost(css):
    css = _re.sub(r"/\*.*?\*/", "", css, flags=_re.S)
    out, i, n = [], 0, len(css)
    def block(s, plain):
        res, j = [], 0
        while True:
            a = s.find("{", j)
            if a < 0: break
            sel = s[j:a].strip()
            if sel.startswith("@keyframes") or sel.startswith("@font-face"):
                depth, k = 1, a + 1
                while depth: depth += {"{": 1, "}": -1}.get(s[k], 0); k += 1
                res.append(s[j:k].strip()); j = k; continue
            if sel.startswith("@"):
                depth, k = 1, a + 1
                while depth: depth += {"{": 1, "}": -1}.get(s[k], 0); k += 1
                res.append(sel + " {\n" + block(s[a + 1:k - 1], plain) + "\n}"); j = k; continue
            b = s.find("}", a)
            body = s[a + 1:b]
            if sel.startswith("~"): res.append(sel[1:].strip() + " { " + body.strip() + " }")
            else: res.append(_boost_sel(sel) + " { " + _boost_decls(body) + " }")
            j = b + 1
        return "\n".join(res)
    return block(css, False)
