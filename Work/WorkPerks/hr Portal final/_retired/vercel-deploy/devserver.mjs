/* Local test server — stands in for Vercel so you can try the real thing
 * before deploying. Serves public/ and routes /api/rest/v1/* through the same
 * proxy function Vercel will run.
 *
 * Run:  node devserver.mjs
 * Stop: Ctrl-C
 *
 * The database key is read from the environment, exactly as on Vercel, so it
 * still never reaches the browser.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import handler from "./api/rest/v1/[...path].js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "public");
const PORT = process.env.PORT || 4321;

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost");

  if (u.pathname.startsWith("/api/rest/v1/")) {
    req.query = { path: u.pathname.replace("/api/rest/v1/", "").split("/").filter(Boolean) };
    let body = "";
    for await (const c of req) body += c;
    try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = {}; }
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); return res; };
    res.send = (t) => { res.end(t); return res; };
    return handler(req, res);
  }

  const f = path.join(ROOT, u.pathname === "/" ? "index.html" : u.pathname);
  if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) {
    res.setHeader("content-type", f.endsWith(".html") ? "text/html; charset=utf-8" : "application/octet-stream");
    return res.end(fs.readFileSync(f));
  }
  res.statusCode = 404;
  res.end("Not found");
}).listen(PORT, () => {
  const t = process.env.PILOT_TOKEN;
  console.log(`\n  Open:  http://localhost:${PORT}/${t ? "?k=" + t : ""}\n`);
  console.log(`  writes: ${String(process.env.ALLOW_WRITES).toLowerCase() === "true" ? "ON" : "off"}`);
});
