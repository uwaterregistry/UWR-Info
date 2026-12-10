import { createServer } from "node:http";
import { connectMcpHttp } from "./mcp.js";
import { buildEvidenceReport, getLiquidityEvents, getPoolSnapshot, getRecentTrades, getReference, getUnderOneUsdtIndicator } from "./data.js";

const port = Number(process.env.PORT ?? 3000);
const server = createServer(async (req, res) => {
  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, mcp-session-id, mcp-protocol-version, accept",
    "access-control-expose-headers": "mcp-session-id, mcp-protocol-version"
  };
  const send = (status: number, body: unknown) => {
    res.writeHead(status, headers);
    res.end(status === 204 ? undefined : JSON.stringify(body, null, 2));
  };
  if (req.method === "OPTIONS") return send(204, {});
  const url = new URL(req.url ?? "/", "http://localhost");
  try {
    if (url.pathname === "/mcp") {
      if (req.method !== "POST") return send(405, { error: "Stateless MCP endpoint accepts POST requests only." });
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += part.length;
        if (size > 1_000_000) return send(413, { error: "MCP request body exceeds 1 MB." });
        chunks.push(part);
      }
      let body: unknown;
      try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
      catch { return send(400, { error: "Invalid JSON request body." }); }
      await connectMcpHttp(req, res, body);
      return;
    }
    if (req.method !== "GET") return send(405, { error: "Read-only REST service: GET only." });
    if (url.pathname === "/health") return send(200, { ok: true, service: "mitiw-readonly-agent-service", mcp: "/mcp", checkedAt: new Date().toISOString() });
    if (url.pathname === "/api/mitiw/reference") return send(200, getReference());
    if (url.pathname === "/api/mitiw/benchmark") return send(200, await getBenchmark());
    if (url.pathname === "/api/mitiw/pool") return send(200, await getPoolSnapshot());
    if (url.pathname === "/api/mitiw/trades") return send(200, await getRecentTrades(Number(url.searchParams.get("limit") ?? 10)));
    if (url.pathname === "/api/mitiw/liquidity-events") {
      const from = url.searchParams.has("fromBlock") ? Number(url.searchParams.get("fromBlock")) : undefined;
      const to = url.searchParams.has("toBlock") ? Number(url.searchParams.get("toBlock")) : undefined;
      return send(200, await getLiquidityEvents(from, to));
    }
    if (url.pathname === "/api/mitiw/report") return send(200, await buildEvidenceReport());
    if (url.pathname === "/api/mitiw/size-check") return send(200, await getUnderOneUsdtIndicator(Number(url.searchParams.get("notionalUsd") ?? 1)));
    return send(404, { error: "Not found", endpoints: ["/health", "/api/mitiw/reference", "/api/mitiw/pool", "/api/mitiw/trades", "/api/mitiw/liquidity-events", "/api/mitiw/report", "/api/mitiw/size-check?notionalUsd=1", "POST /mcp"] });
  } catch (e) {
    if (!res.headersSent) return send(502, { error: e instanceof Error ? e.message : "Upstream data unavailable", checkedAt: new Date().toISOString() });
    res.destroy(e instanceof Error ? e : undefined);
  }
});
server.listen(port, "0.0.0.0", () => process.stdout.write(`MitiW REST + Streamable HTTP MCP service listening on ${port}
`));
