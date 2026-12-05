import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { tokenReference, poolMarketData, inventorySourceReference } from "./market.js";
import { handleMcp } from "./mcp.js";

const port = Number(process.env.PORT || 8787);
const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const send = (status, type, body) => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
    res.end(body);
  };
  try {
    if (req.method === "GET" && url.pathname === "/") return send(200, "text/html; charset=utf-8", html);
    if (req.method === "GET" && url.pathname === "/health") return send(200, "application/json", JSON.stringify({ ok: true, mode: "read-only" }));
    if (req.method === "GET" && url.pathname === "/api/token") return send(200, "application/json", JSON.stringify(tokenReference()));
    if (req.method === "GET" && url.pathname === "/api/inventory/source") return send(200, "application/json", JSON.stringify(inventorySourceReference()));
    if (req.method === "GET" && url.pathname === "/api/market/pool") return send(200, "application/json", JSON.stringify(await poolMarketData()));
    if (req.method === "POST" && url.pathname === "/mcp") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      return send(200, "application/json", JSON.stringify(await handleMcp(body)));
    }
    return send(404, "application/json", JSON.stringify({ error: "Not found" }));
  } catch (error) {
    return send(502, "application/json", JSON.stringify({ error: error.message }));
  }
}).listen(port, () => console.log(`Miti-X read-only gateway listening on port ${port}`));
