import http from "node:http";
import readline from "node:readline";
import { handleMcp, LINKS } from "./mcp.js";

const PORT = Number(process.env.PORT ?? 8790);
const HOST = process.env.HOST ?? "127.0.0.1";           // loopback by default
const AUTH = process.env.MCP_AUTH_TOKEN;                 // optional bearer for the HTTP endpoint
const ORIGINS = (process.env.MCP_ALLOWED_ORIGINS ?? "").split(",").map(s => s.trim()).filter(Boolean);
const MAX_BODY = 64 * 1024;

if (process.argv.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin });
  for await (const line of rl) {
    if (!line.trim()) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { console.log(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error." } })); continue; }
    const out = Array.isArray(msg) ? (await Promise.all(msg.map(handleMcp))).filter(Boolean) : await handleMcp(msg);
    if (out && (!Array.isArray(out) || out.length)) console.log(JSON.stringify(out));
  }
} else {
  const send = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };

  // Naive per-IP limiter: 60 requests/minute.
  const hits = new Map();
  const limited = ip => {
    const now = Date.now(), h = (hits.get(ip) ?? []).filter(t => now - t < 60000);
    h.push(now); hits.set(ip, h); return h.length > 60;
  };

  http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { ok: true });
    if (req.method === "GET" && url.pathname === "/.well-known/agent.json")
      return send(res, 200, { name: "UWR Xpress MCP (read-only)", mcp: "/mcp", mode: "read-only", officialListing: LINKS.listing });
    if (url.pathname !== "/mcp") return send(res, 404, { error: "Not found." });
    if (req.method !== "POST") { res.setHeader("allow", "POST"); return send(res, 405, { error: "Use POST." }); }

    // DNS-rebinding / cross-site protection: browsers send Origin; reject unless allow-listed.
    const origin = req.headers.origin;
    if (origin && !ORIGINS.includes(origin)) return send(res, 403, { error: "Origin not allowed." });
    if (AUTH && req.headers.authorization !== `Bearer ${AUTH}`) return send(res, 401, { error: "Unauthorized." });
    if (limited(req.socket.remoteAddress)) return send(res, 429, { error: "Rate limit." });

    let raw = "";
    for await (const chunk of req) { raw += chunk; if (raw.length > MAX_BODY) return send(res, 413, { error: "Body too large." }); }
    let msg;
    try { msg = JSON.parse(raw); } catch { return send(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error." } }); }

    const out = Array.isArray(msg) ? (await Promise.all(msg.map(handleMcp))).filter(Boolean) : await handleMcp(msg);
    if (!out || (Array.isArray(out) && !out.length)) { res.writeHead(202); return res.end(); }
    send(res, 200, out);
  }).listen(PORT, HOST, () => console.error(`uwrxpress-mcp (read-only) on http://${HOST}:${PORT}/mcp`));
}
