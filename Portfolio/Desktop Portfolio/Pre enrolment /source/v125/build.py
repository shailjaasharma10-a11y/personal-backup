import sys
exec(open(sys.argv[1]+"/boost.py").read())
V=sys.argv[1]; parts=["_engine.js","_page.js","_fmt.js","_tail.js","_gx.js","_motion.js","_v100.js","_v101.js","_v102.js","_v103.js","_v104.js","_v106.js","_v109.js","_v111.js","_v112.js","_v116.js","_v117.js","_v118.js","_v120.js","_v123.js","_v124.js","_smooth.js"]; app="".join(open(f"{V}/"+p).read() for p in parts)+"  smooth();\n})();\n"; open(f"{V}/app.js","w").write(app); css=open(f"{V}/old.css").read()+"\n"+open(f"{V}/v10.css").read()+"\n"+open(f"{V}/story.css").read()+"\n"+open(f"{V}/ed.css").read()+"\n"+open(f"{V}/x.css").read()+"\n"+open(f"{V}/motion.css").read()+"\n"+open(f"{V}/type.css").read()+"\n"+open(f"{V}/gx.css").read(); exec(open(f"{V}/theme.py").read()); css=retheme(css)+"\n"+open(f"{V}/theme.css").read()+"\n"+open(f"{V}/tg.css").read()+"\n"+open(f"{V}/v98.css").read()+"\n"+open(f"{V}/v100.css").read()+"\n"+open(f"{V}/v101.css").read()+"\n"+open("cs/tokens.css").read()+"\n"+open(f"{V}/v102.css").read()+"\n"+open(f"{V}/v103.css").read()+"\n"+open(f"{V}/v105.css").read()+"\n"+boost(open(f"{V}/v106.css").read())+"\n"+boost(open(f"{V}/v109.css").read())+"\n"+boost(open(f"{V}/v111.css").read())+"\n"+boost(open(f"{V}/v112.css").read())+"\n"+boost(open(f"{V}/v114.css").read())+"\n"+boost(open(f"{V}/v115.css").read())+"\n"+boost(open(f"{V}/v116.css").read())+"\n"+boost(open(f"{V}/v116b.css").read())+"\n"+boost(open(f"{V}/v117.css").read())+"\n"+boost(open(f"{V}/v118.css").read())+"\n"+boost(open(f"{V}/v119.css").read())+"\n"+boost(open(f"{V}/v120.css").read())+"\n"+boost(open(f"{V}/v121.css").read())+"\n"+boost(open(f"{V}/v122.css").read())+"\n"+boost(open(f"{V}/v123.css").read())+"\n"+boost(open(f"{V}/v124.css").read())+"\n"+boost(open(f"{V}/v125.css").read()); illus=""; three=open(f"{V}/three.mjs").read()
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FAF8F3">
<title>Pre-Enrolment Portal</title>
<meta name="description" content="A case study on redesigning employee health-insurance pre-enrolment: the evidence, four design decisions and a working prototype.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<script>if (/[?&]static([=&]|$)/.test(location.search)) document.documentElement.setAttribute("data-static", ""); else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("anim");</script>
<script src="https://cdn.jsdelivr.net/npm/motion@11.18.2/dist/motion.js"></script>
<style>
{css}
</style>
</head>
<body>
<a class="skip" href="#page">Skip to content</a>
<header class="nav"><nav class="nav-bar" aria-label="Sections">
  <a class="back-home" href="../../" aria-label="Back to portfolio"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></a>
  <span class="nav-cur" aria-hidden="true">Overview</span>
  <button class="nav-tg" type="button" aria-expanded="false" aria-controls="links" aria-label="Open sections menu"><i></i><i></i><i></i></button>
  <ul class="links" id="links"></ul>
  <svg class="progress" viewBox="0 0 40 40" aria-hidden="true"><circle class="bg" cx="20" cy="20" r="15"/><circle class="fg" id="progFg" cx="20" cy="20" r="15" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>
</nav></header>
<main id="page" tabindex="-1"><noscript><p style="padding:24px">This case study needs JavaScript for its interactive parts.</p></noscript></main>
<script>
{illus}
</script>
<script>
{app}
</script>
</body>
</html>
'''
_sd=f"{V}/stage/dist"; _scss=open(_sd+"/stage.css").read(); _sjs=open(_sd+"/stage.js").read()
html=html.replace("</style>\n</head>", "\n/* stageshow demos */\n"+_scss+"\n</style>\n</head>",1).replace("</body>\n</html>", "<script>\n"+_sjs+"\n</script>\n</body>\n</html>",1)
html=html.replace("family=Geist:wght@400;500;600&family=Geist+Mono", "family=Rubik:wght@400;500;600&family=Geist:wght@400;500;600&family=Geist+Mono",1)
open(sys.argv[2],"w").write(html); print(len(html),"bytes")
