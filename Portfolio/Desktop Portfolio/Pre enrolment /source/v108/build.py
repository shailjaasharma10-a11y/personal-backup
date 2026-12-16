# v108 · standalone page: the Utilisation case study's stylesheet and scripts (recoloured) + v108.css + body.html
# usage (from source/): python3 v108/build.py v108 preview/v108.html
import sys
V, out = sys.argv[1], sys.argv[2]
r = lambda f: open(f"{V}/{f}").read()
head = """<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pre-Enrolment Portal · Case study</title>
<meta name="theme-color" content="#FAF8F3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap">
"""
html = head + "<style>\n" + r("ref.css") + "\n" + r("v108.css") + "\n" + r("motion.css") + "\n</style>\n<body>\n" + r("body.html") + "\n<script>\n" + r("ref.js") + "\n" + r("v108.js") + "\n</script>\n</body>\n</html>\n"
open(out, "w").write(html)
print(len(html), "bytes")
