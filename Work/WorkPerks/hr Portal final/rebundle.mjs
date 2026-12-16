#!/usr/bin/env node
/* Re-injects the five modules into Recognition-Flexi.html as separate scripts.
   Run after editing anything in deploy/public/. */
import { readFileSync, writeFileSync } from 'node:fs'
const MODS = [
  ['flexi-store-standalone.js', 'in-page data layer — this build has no server'],
  ['flexi-data.js', 'the Flexi Pay model (window.FLEXIPAY)'],
  ['flexi.js', 'the dashboard band and the five Flexi screens'],
  ['ask.js', 'the Ask assistant'],
  ['policy-intake.js', 'policy document intake']
]
const START = '<!-- flexi+ask+policy bundle -->', END = '<!-- /flexi+ask+policy bundle -->'
const bundle = MODS.map(([f, d]) =>
  `<!-- ${f} · ${d} -->\n<script>\n${readFileSync('deploy/public/' + f, 'utf8')}\n</script>`).join('\n')
const p = 'Recognition-Flexi.html'
let s = readFileSync(p, 'utf8')
const init = process.argv.includes('--init')

/* This used to append at </body> whenever the marker was missing. But missing
   does not mean never-bundled: the file currently carries all five modules
   inline with no marker, so that path would have shipped a SECOND copy of each
   and let the appended one quietly win. Refuse unless --init says a first
   bundling is genuinely what was meant. */
if (!s.includes(START) && !init) {
  console.error('no ' + START + ' in ' + p + '.')
  console.error('Its modules appear to be inline already, so re-bundling would append a')
  console.error('second copy of all ' + MODS.length + ' — the appended copy would win.')
  console.error('If a first bundling really is intended:  node rebundle.mjs --init')
  process.exit(1)
}
if (!s.includes(START) && !s.includes('</body>')) {
  console.error('--init given, but ' + p + ' has neither ' + START + ' nor </body> to insert before.')
  process.exit(1)
}

s = s.includes(START)
  ? s.slice(0, s.indexOf(START)) + START + '\n' + bundle + '\n' + END + s.slice(s.indexOf(END) + END.length)
  : s.replace('</body>', START + '\n' + bundle + '\n' + END + '\n</body>')
writeFileSync(p, s)
console.log((init ? 'bundled ' : 're-bundled ') + MODS.length + ' modules into ' + p)
