import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { handleMcp } from "./mcp.js";

const port = Number(process.env.PORT || 8788);
const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
const listing = "https://uwrxpress.uwaterregistry.io/ProjectListing";

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const send = (status, type, body) => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" });
    res.end(body);
  };
  try {
    if (req.method === "GET" && url.pathname === "/") return send(200, "text/html; charset=utf-8", html);
    if (req.method === "GET" && url.pathname === "/health") return send(200, "application/json", JSON.stringify({ ok: true, app: "uwrxpress-agent-discovery", mode: "discovery-only" }));
    if (req.method === "GET" && url.pathname === "/.well-known/agent.json") {
      return send(200, "application/json", JSON.stringify({
        name: "UWR Xpress Discovery Assistant",
        description: "Read-only discovery guide for the official UWR Xpress water-credit project marketplace.",
        homepage: listing,
        capabilities: ["marketplace-discovery", "project-search-guidance", "buyer-policy-explanation"],
        mcpEndpoint: "/mcp",
        transactionExecution: false,
        authoritativeMarketplace: listing
      }));
    }
    if (req.method === "POST" && url.pathname === "/mcp") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      if (Buffer.concat(chunks).length > 65536) return send(413, "application/json", JSON.stringify({ error: "Request too large" }));
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      return send(200, "application/json", JSON.stringify(handleMcp(body)));
    }
    return send(404, "application/json", JSON.stringify({ error: "Not found" }));
  } catch {
    return send(400, "application/json", JSON.stringify({ error: "Invalid request" }));
  }
}).listen(port, () => console.log(`UWR Xpress discovery app listening on port ${port}`));
