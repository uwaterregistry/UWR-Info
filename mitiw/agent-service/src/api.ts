import { createServer } from "node:http";
import { buildEvidenceReport, getLiquidityEvents, getPoolSnapshot, getRecentTrades, getReference } from "./data.js";

const port = Number(process.env.PORT ?? 3000);
const server = createServer(async (req, res) => {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "content-type"
  };
  const send = (status: number, body: unknown) => {
    res.writeHead(status, headers);
    res.end(JSON.stringify(body, null, 2));
  };
  if (req.method === "OPTIONS") return send(204, {});
  if (req.method !== "GET") return send(405, { error: "Read-only service: GET only." });
  const url = new URL(req.url ?? "/", "http://localhost");
  try {
    if (url.pathname === "/health") return send(200, { ok: true, service: "mitiw-readonly-agent-service", checkedAt: new Date().toISOString() });
    if (url.pathname === "/api/mitiw/reference") return send(200, getReference());
    if (url.pathname === "/api/mitiw/pool") return send(200, await getPoolSnapshot());
    if (url.pathname === "/api/mitiw/trades") return send(200, await getRecentTrades(Number(url.searchParams.get("limit") ?? 10)));
    if (url.pathname === "/api/mitiw/liquidity-events") {
      const from = url.searchParams.has("fromBlock") ? Number(url.searchParams.get("fromBlock")) : undefined;
      const to = url.searchParams.has("toBlock") ? Number(url.searchParams.get("toBlock")) : undefined;
      return send(200, await getLiquidityEvents(from, to));
    }
    if (url.pathname === "/api/mitiw/report") return send(200, await buildEvidenceReport());
    return send(404, { error: "Not found", endpoints: ["/health", "/api/mitiw/reference", "/api/mitiw/pool", "/api/mitiw/trades", "/api/mitiw/liquidity-events", "/api/mitiw/report"] });
  } catch (e) {
    return send(502, { error: e instanceof Error ? e.message : "Upstream data unavailable", checkedAt: new Date().toISOString() });
  }
});
server.listen(port, "0.0.0.0", () => process.stdout.write(`MitiW read-only API listening on ${port}\n`));
