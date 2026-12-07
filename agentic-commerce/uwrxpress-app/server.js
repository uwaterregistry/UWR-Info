import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const port = Number(process.env.PORT || 8788);
const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
const listing = "https://uwrxpress.uwaterregistry.io/ProjectListing";

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const send = (status, type, body) => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" });
    res.end(body);
  };
  if (req.method === "GET" && url.pathname === "/") return send(200, "text/html; charset=utf-8", html);
  if (req.method === "GET" && url.pathname === "/health") return send(200, "application/json", JSON.stringify({ ok: true, app: "uwrxpress-agent-discovery", mode: "discovery-only" }));
  if (req.method === "GET" && url.pathname === "/.well-known/agent.json") {
    return send(200, "application/json", JSON.stringify({
      name: "UWR Xpress Discovery Assistant",
      description: "Read-only discovery guide for the official UWR Xpress water-credit project marketplace.",
      homepage: listing,
      capabilities: ["marketplace-discovery", "project-search-guidance", "buyer-policy-explanation"],
      transactionExecution: false,
      authoritativeMarketplace: listing
    }));
  }
  return send(404, "application/json", JSON.stringify({ error: "Not found" }));
}).listen(port, () => console.log(`UWR Xpress discovery app listening on port ${port}`));
