#!/usr/bin/env python3
"""Turn a policy .txt into a PDF the portal's own reader can parse.

policy-intake.js has no PDF library. It finds `stream…endstream`, keeps the
plain ones, and inside BT/ET collects (…) literals, treating Td/TD/T*/'/" as
line breaks. So: uncompressed content streams, one Td per line, ASCII only.
"""
import sys, re, os

PAGE_W, PAGE_H = 595.28, 841.89
MARGIN_X, TOP, BOTTOM = 56, 790, 60
SIZE, LEAD = 10.5, 15.0


def esc(s):
    return s.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)")


def asciify(s):
    s = s.replace(" — ", " - ").replace(" – ", " - ")
    for a, b in [("—", "-"), ("–", "-"), ("·", "-"),
                 ("‘", "'"), ("’", "'"), ("“", '"'),
                 ("”", '"'), ("₹", "Rs "), ("…", "...")]:
        s = s.replace(a, b)
    return "".join(c if 32 <= ord(c) < 127 else " " for c in s)


def is_heading(line):
    t = line.strip()
    if not t:
        return False
    if re.match(r"^\d+\.\s", t) or t.startswith("BAND "):
        return True
    letters = [c for c in t if c.isalpha()]
    return bool(letters) and all(c.isupper() for c in letters) and len(t) > 3


def paginate(lines):
    """Lay lines out into pages, keeping a heading with the block under it."""
    pages, cur, y = [], [], TOP
    for i, raw in enumerate(lines):
        line = asciify(raw.rstrip())
        if y < BOTTOM:
            pages.append(cur)
            cur, y = [], TOP
        # Don't strand a heading at the foot of a page.
        if is_heading(line) and y < BOTTOM + LEAD * 3:
            pages.append(cur)
            cur, y = [], TOP
        cur.append((line, is_heading(line), y))
        y -= LEAD
    if cur:
        pages.append(cur)
    return pages


FOOTER = "Bajaj Finserv Health People Ops Internal Page %d of %d"


def content(page, idx, total):
    """One BT/ET block per page. Td moves the cursor, which is also what the
       portal's extractor reads as 'this is a new line'.

       The footer is not decoration. readPdf() decides a stream is already
       plain text by finding 40 straight characters of [A-Za-z0-9 ()[]<>/] —
       and a page of grid rows never has 40 in a row, because every ':' ','
       and '.' breaks the run. Such a page is mistaken for compressed, fails
       to inflate, and drops out silently: the band grid page vanished exactly
       this way. One unpunctuated footer line per page is 52 clean characters
       and keeps every page readable."""
    out = ["BT"]
    prev_x, prev_y = 0, 0
    for text, bold, y in list(page) + [(FOOTER % (idx, total), False, 38.0)]:
        font = "/F2" if bold else "/F1"
        out.append("%s %.1f Tf" % (font, SIZE))
        out.append("%.2f %.2f Td" % (MARGIN_X - prev_x, y - prev_y))
        prev_x, prev_y = MARGIN_X, y
        if text.strip():
            out.append("(%s) Tj" % esc(text))
    out.append("ET")
    return "\n".join(out).encode("latin-1")


def build(txt_path, pdf_path, title):
    with open(txt_path) as f:
        lines = f.read().split("\n")
    pages = paginate(lines)

    objs, page_ids = {}, []
    # 1 catalog, 2 pages, 3 F1, 4 F2, then page+content pairs.
    nid = 5
    for pg in pages:
        page_ids.append(nid)
        nid += 2

    objs[3] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
    objs[4] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"

    for n, (pid, pg) in enumerate(zip(page_ids, pages), start=1):
        stream = content(pg, n, len(pages))
        objs[pid] = (
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] "
            b"/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents %d 0 R >>"
            % (PAGE_W, PAGE_H, pid + 1))
        objs[pid + 1] = (b"<< /Length %d >>\nstream\n" % len(stream)) + stream + b"\nendstream"

    kids = b" ".join(b"%d 0 R" % p for p in page_ids)
    objs[2] = b"<< /Type /Pages /Count %d /Kids [%s] >>" % (len(page_ids), kids)
    objs[1] = (b"<< /Type /Catalog /Pages 2 0 R >>")

    out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = {}
    for num in sorted(objs):
        offsets[num] = len(out)
        out += b"%d 0 obj\n" % num + objs[num] + b"\nendobj\n"

    xref_at = len(out)
    top = max(objs) + 1
    out += b"xref\n0 %d\n" % top
    out += b"0000000000 65535 f \n"
    for num in range(1, top):
        out += b"%010d 00000 n \n" % offsets.get(num, 0)
    out += (b"trailer\n<< /Size %d /Root 1 0 R /Info << /Title (%s) >> >>\nstartxref\n%d\n%%%%EOF\n"
            % (top, esc(title).encode("latin-1"), xref_at))

    with open(pdf_path, "wb") as f:
        f.write(bytes(out))
    return len(pages), len(out)


if __name__ == "__main__":
    src, dst, title = sys.argv[1], sys.argv[2], sys.argv[3]
    n, size = build(src, dst, title)
    print("%s -> %s  (%d pages, %d bytes)" % (os.path.basename(src), os.path.basename(dst), n, size))
