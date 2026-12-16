import sys
V=sys.argv[1]; parts=["_engine.js","_page.js","_fmt.js","_tail.js","_vf.js","_motion.js","_smooth.js"]; app="".join(open(f"{V}/"+p).read() for p in parts)+"  smooth();\n})();\n"; open(f"{V}/app.js","w").write(app); css=open(f"{V}/old.css").read()+"\n"+open(f"{V}/v10.css").read()+"\n"+open(f"{V}/story.css").read()+"\n"+open(f"{V}/ed.css").read()+"\n"+open(f"{V}/x.css").read()+"\n"+open(f"{V}/motion.css").read()+"\n"+open(f"{V}/prob.css").read()+"\n"+open(f"{V}/vf.css").read(); exec(open(f"{V}/theme.py").read()); css=retheme(css)+"\n"+open(f"{V}/theme.css").read()+"\n"+open(f"{V}/tg.css").read(); illus=""; three=open(f"{V}/three.mjs").read()
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>Pre-Enrolment Portal</title>
<meta name="description" content="A case study on redesigning employee health-insurance pre-enrolment: the evidence, four design decisions and a working prototype.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<script>if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("anim");</script>
<script src="https://cdn.jsdelivr.net/npm/motion@11.18.2/dist/motion.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<style>
{css}
</style>
</head>
<body>
<a class="skip" href="#page">Skip to content</a>
<header class="nav"><nav class="nav-bar" aria-label="Sections">
  <a class="back-home" href="#" aria-label="Back to work"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></a>
  <a class="tg-brand x-top" href="#overview"><i aria-hidden="true"></i>Pre-Enrolment Portal<span> / Case study</span></a>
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
open(sys.argv[2],"w").write(html); print(len(html),"bytes")
