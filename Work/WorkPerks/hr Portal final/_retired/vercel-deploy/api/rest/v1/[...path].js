/* Supabase proxy.
 *
 * Why this exists: the browser must never hold the database key. Hosting the
 * page with the service_role key in it would hand every visitor full read and
 * write over every client's data, security rules bypassed. Here the key lives
 * in a Vercel environment variable, server-side, and the browser only ever
 * talks to this function.
 *
 * This is a pilot gate, not authentication. It is deliberately narrow:
 *   - only the tables and functions the app actually reads
 *   - only GET, plus one POST, and only when writes are switched on
 *   - a shared token every request must carry
 * Replace the whole thing with real Supabase auth and the publishable key
 * when that lands. Then the browser can talk to Supabase directly again.
 */

const READ_TABLES = new Set([
  "listing", "variant", "taxonomy", "center", "storefront_order", "customer",
  "ops_users", "field_definition", "error_catalogue",
  "my_reward_grants", "my_certificates", "my_wallet_ledger",
  "my_orders", "my_claims", "my_gyftr_vouchers"
]);
const READ_RPC  = new Set(["api_contract", "me_context", "my_grantable", "my_wallet",
                           "check_affordability"]);
const WRITE_RPC = new Set(["give_reward_by_code"]);

export default async function handler(req, res) {
  const BASE  = process.env.SUPABASE_URL;
  const KEY   = process.env.SUPABASE_SERVICE_KEY;
  const TOKEN = process.env.PILOT_TOKEN;
  const WRITES_ON = String(process.env.ALLOW_WRITES || "").toLowerCase() === "true";

  if (!BASE || !KEY) {
    return res.status(500).json({ code: "not_configured",
      message: "SUPABASE_URL and SUPABASE_SERVICE_KEY are not set on the server." });
  }

  // ---- the pilot gate -----------------------------------------------------
  if (TOKEN) {
    const sent = req.headers["x-pilot-token"];
    if (sent !== TOKEN) {
      return res.status(401).json({ code: "PGRST301",
        message: "This pilot needs an access link. Ask whoever sent you for the full URL." });
    }
  }

  // ---- only what the app genuinely reads ----------------------------------
  const parts = [].concat(req.query.path || []);
  const isRpc = parts[0] === "rpc";
  const name  = isRpc ? parts[1] : parts[0];

  if (!name) return res.status(404).json({ code: "not_found", message: "No target." });

  let allowed = false;
  if (req.method === "GET") {
    allowed = isRpc ? READ_RPC.has(name) : READ_TABLES.has(name);
  } else if (req.method === "POST" && isRpc) {
    allowed = WRITE_RPC.has(name) && WRITES_ON;
    if (WRITE_RPC.has(name) && !WRITES_ON) {
      return res.status(403).json({ code: "writes_off",
        message: "Writes are switched off for this pilot. Set ALLOW_WRITES=true to enable them." });
    }
  }
  if (!allowed) {
    return res.status(403).json({ code: "not_permitted",
      message: `This pilot does not expose ${req.method} ${isRpc ? "rpc/" : ""}${name}.` });
  }

  // ---- forward -------------------------------------------------------------
  const qs  = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  const url = `${BASE}/rest/v1/${isRpc ? "rpc/" : ""}${name}${qs}`;

  const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` };
  // Range drives paging past PostgREST's 1000-row cap; Prefer carries count=exact.
  if (req.headers["range"])  headers["Range"]  = req.headers["range"];
  if (req.headers["prefer"]) headers["Prefer"] = req.headers["prefer"];
  if (req.method === "POST") headers["Content-Type"] = "application/json";

  try {
    const r = await fetch(url, {
      method: req.method,
      headers,
      body: req.method === "POST" ? JSON.stringify(req.body ?? {}) : undefined
    });
    const text = await r.text();
    const cr = r.headers.get("content-range");
    if (cr) res.setHeader("Content-Range", cr);
    res.setHeader("Content-Type", r.headers.get("content-type") || "application/json");
    return res.status(r.status).send(text);
  } catch (e) {
    return res.status(502).json({ code: "offline",
      message: "The database did not answer.", details: { reason: String(e && e.message || e) } });
  }
}
