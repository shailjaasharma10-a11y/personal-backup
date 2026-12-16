// Keeps the staging URL in sync with this folder.
// Watches case-study.html and img/, and on every save rebuilds pre-enrolment-staging/
// and deploys it to Vercel production for that project (same URL every time).
// Run:  node staging-watch.mjs        Stop: Ctrl+C
import { watch, cpSync, mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { execFile, spawn } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const SRC = join(ROOT, "case-study.html");
const IMG = join(ROOT, "img");
const OUT = join(ROOT, "pre-enrolment-staging");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const log = (...a) => console.log(new Date().toLocaleTimeString(), ...a);

// Render the page once so the text is in the HTML for tools that don't run JavaScript.
function prerender() {
  return new Promise(resolve => {
    if (!existsSync(CHROME)) return resolve(null);
    const prof = join(tmpdir(), "staging-chrome-" + Date.now());
    let html = "";
    const p = spawn(CHROME, ["--headless=new", `--user-data-dir=${prof}`, "--disable-gpu", "--force-prefers-reduced-motion",
      "--virtual-time-budget=8000", "--window-size=1440,900", "--dump-dom", "file://" + SRC]);
    p.stdout.on("data", d => { html += d; });
    const kill = setTimeout(() => p.kill(), 14000);
    p.on("close", () => { clearTimeout(kill); try { rmSync(prof, { recursive: true, force: true }); } catch {} resolve(html.includes("</html>") ? html : null); });
  });
}

let busy = false, again = false, timer = null;
async function build() {
  if (busy) { again = true; return; }
  busy = true;
  try {
    mkdirSync(join(OUT, "img"), { recursive: true });
    for (const f of readdirSync(IMG)) if (/\.(png|jpe?g|webp|svg|html)$/i.test(f)) cpSync(join(IMG, f), join(OUT, "img", f));
    const pre = await prerender();
    if (pre) writeFileSync(join(OUT, "index.html"), "<!doctype html>\n" + pre.replace(/^<!doctype html>\s*/i, ""));
    else cpSync(SRC, join(OUT, "index.html"));
    log("built", pre ? "(pre-rendered)" : "(raw copy)", "→ deploying…");
    await new Promise(res => execFile("npx", ["-y", "vercel@latest", "deploy", "--prod", "--yes"], { cwd: OUT, maxBuffer: 1 << 24 }, (err, stdout, stderr) => {
      const out = stdout + stderr, url = (out.match(/Aliased\s+(https:\/\/\S+)/) || [])[1];
      if (err && !url) log("deploy failed:", out.split("\n").filter(Boolean).slice(-3).join(" | "));
      else log("live:", url || "(see Vercel dashboard)");
      res();
    }));
  } catch (e) { log("error:", e.message); }
  busy = false;
  if (again) { again = false; build(); }
}
const kick = () => { clearTimeout(timer); timer = setTimeout(build, 1500); };

/* watch the folder, not the file: editors often save by replacing the file */
watch(ROOT, (ev, name) => { if (name === "case-study.html") kick(); });
watch(IMG, kick);
log("watching case-study.html and img/ … (Ctrl+C to stop)");
if (process.argv.includes("--now")) build();
