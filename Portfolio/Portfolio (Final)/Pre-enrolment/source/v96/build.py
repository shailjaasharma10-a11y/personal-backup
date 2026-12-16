import sys
# v96: one page, built from page.html with style.css and app.js inlined
V = sys.argv[1]
html = open(f"{V}/page.html").read()
html = html.replace("/*CSS*/", open(f"{V}/style.css").read()).replace("/*JS*/", open(f"{V}/app.js").read())
open(sys.argv[2], "w").write(html)
print(len(html), "bytes")
