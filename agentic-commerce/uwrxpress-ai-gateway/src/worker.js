const MARKETPLACE = "https://uwrxpress.uwaterregistry.io/ProjectListing";
const REGISTRY = "https://www.uwaterregistry.io/RouListing";
const SOURCES = [
  { name: "UWR Registry — RoU listings", url: REGISTRY, purpose: "Official registry project records." },
  { name: "UWR Xpress — live marketplace", url: MARKETPLACE, purpose: "Authoritative source for current listings, prices and availability." },
  { name: "UWR Xpress terms", url: "https://uwrxpress.uwaterregistry.io/TermsandConditions", purpose: "Marketplace terms and eligibility." },
  { name: "UWR registration process", url: "https://www.uwaterregistry.io/RouListing/RegistrationProcess", purpose: "Published registration process." },
  { name: "UWR-Info", url: "https://github.com/uwaterregistry/UWR-Info", purpose: "Public AI discovery documentation." },
  { name: "Miti-X", url: "https://www.miti-x.io", purpose: "Miti-X ecosystem information." }
];
const KNOWLEDGE = [
  { topic: "What is a Rainwater Offset Unit (RoU)?", answer: "UWR describes one RoU as representing 1,000 litres (1 cubic metre) of verified water-conservation outcome, potentially including rainwater harvesting, groundwater recharge, water reuse or conservation. This describes UWR's model; it is not independent verification of an individual project.", source: REGISTRY },
  { topic: "What is UWR Xpress?", answer: "UWR Xpress is the marketplace associated with the Universal Water Registry. Its live Project Listing is the authoritative source for current marketplace listings. This gateway does not mirror or estimate live prices, inventory or availability.", source: MARKETPLACE },
  { topic: "Buyer account and eligibility", answer: "UWR confirms that a separate UWR Registry buyer account is not required for the direct purchase-and-retirement route through UWR Xpress. UWR Xpress processes retirement on the purchaser's behalf; the retirement is recorded in UWR Registry and a certificate is emailed. UWR Xpress terms require users to be at least 18 and have legal capacity. This gateway does not facilitate transactions.", source: "https://uwrxpress.uwaterregistry.io/TermsandConditions" },
  { topic: "Are RoUs carbon credits or water rights?", answer: "UWR positions RoUs as water-conservation credits. They should not be described as carbon credits or water rights. Claims should align with the underlying verified water outcome and applicable UWR documentation.", source: REGISTRY }
];
function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, mcp-session-id, mcp-protocol-version", "cache-control": "public, max-age=60" } });
}
const tools = [
  { name: "find_uwr_project_information", description: "Return search hints and the official UWR Xpress listing URL. Does not claim to query live inventory.", inputSchema: { type: "object", properties: { keyword: { type: "string" }, project_type: { type: "string" }, location: { type: "string" } }, additionalProperties: false } },
  { name: "get_uwr_public_knowledge", description: "Retrieve approved explanatory information and source links. UWR's own claims are attributed to UWR.", inputSchema: { type: "object", properties: { topic: { type: "string" } }, additionalProperties: false } },
  { name: "get_uwr_authoritative_sources", description: "Return official UWR and ecosystem source links.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "explain_marketplace_access_policy", description: "Explain the account-free route and 18+ eligibility requirement. Informational only; no checkout or retirement action.", inputSchema: { type: "object", properties: {}, additionalProperties: false } }
];
function mcp(id, result) { return json({ jsonrpc: "2.0", id, result }); }
async function handleMcp(request) {
  let body;
  try { body = await request.json(); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON" } }, 400); }
  const id = body.id ?? null, method = body.method, params = body.params || {};
  if (method === "initialize") return mcp(id, { protocolVersion: params.protocolVersion || "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "uwrxpress-ai-gateway", version: "1.0.0" }, instructions: "Read-only discovery. Current marketplace facts must be verified on official UWR Xpress. No transaction actions are available." });
  if (method === "notifications/initialized") return new Response(null, { status: 202 });
  if (method === "ping") return mcp(id, {});
  if (method === "tools/list") return mcp(id, { tools });
  if (method === "tools/call") {
    const a = params.arguments || {};
    let out;
    if (params.name === "find_uwr_project_information") out = { search_hints: { keyword: a.keyword || null, project_type: a.project_type || null, location: a.location || null }, message: "Use these terms on the official live marketplace. This gateway has no confirmed live inventory feed or query API.", official_marketplace: MARKETPLACE, official_registry: REGISTRY, live_price_or_availability_claim: false };
    else if (params.name === "get_uwr_public_knowledge") { const t = String(a.topic || "").toLowerCase(); out = { items: KNOWLEDGE.filter(x => !t || (x.topic + " " + x.answer).toLowerCase().includes(t)), attribution_note: "UWR methodology descriptions are UWR's own descriptions, not independent assurance." }; }
    else if (params.name === "get_uwr_authoritative_sources") out = { sources: SOURCES };
    else if (params.name === "explain_marketplace_access_policy") out = { account_free_route: "UWR confirms a separate UWR Registry buyer account is not required for direct purchase-and-retirement through UWR Xpress.", retirement_note: "UWR Xpress processes retirement on the purchaser's behalf; the retirement is recorded in UWR Registry and a certificate is emailed.", eligibility: "UWR Xpress terms require users to be at least 18 and have legal capacity.", boundary: "Informational only. This gateway does not prepare, initiate, facilitate or complete a purchase or retirement.", terms: "https://uwrxpress.uwaterregistry.io/TermsandConditions" };
    else return json({ jsonrpc: "2.0", id, error: { code: -32602, message: "Unknown tool" } }, 400);
    return mcp(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: false });
  }
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }, 400);
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, mcp-session-id, mcp-protocol-version" } });
    if (url.pathname === "/health") return json({ status: "ok", service: "uwrxpress-ai-gateway", mode: "read-only" });
    if (url.pathname === "/.well-known/agent.json") return json({ schema_version: "1.0.0", name: "UWR Xpress AI Gateway", description: "Read-only AI discovery gateway for public UWR information.", homepage: new URL("/", request.url).toString(), api: new URL("/api/v1", request.url).toString(), mcp: new URL("/mcp", request.url).toString(), marketplace: MARKETPLACE, registry: REGISTRY, capabilities: ["public-knowledge", "source-discovery", "marketplace-handoff"], transaction_capabilities: [] });
    if (url.pathname === "/api/v1") return json({ name: "UWR Xpress AI Gateway API", version: "1.0.0", endpoints: { catalog: "/api/v1/catalog", knowledge: "/api/v1/knowledge", sources: "/api/v1/sources", project_search: "/api/v1/project-search?keyword=" }, mcp: "/mcp", marketplace: MARKETPLACE, note: "Read-only. Verify current listings, prices and availability on UWR Xpress." });
    if (url.pathname === "/api/v1/catalog") return json({ project_listing: MARKETPLACE, registry_listing: REGISTRY, project_types_to_explore: ["Rainwater harvesting", "Groundwater recharge", "Wastewater recycling and reuse", "Water conservation"], live_inventory_feed_confirmed: false });
    if (url.pathname === "/api/v1/knowledge") return json({ items: KNOWLEDGE });
    if (url.pathname === "/api/v1/sources") return json({ sources: SOURCES });
    if (url.pathname === "/api/v1/project-search") return json({ search_hints: { keyword: url.searchParams.get("keyword"), project_type: url.searchParams.get("project_type"), location: url.searchParams.get("location") }, message: "Search hints only; no current listing, price or availability is asserted.", official_marketplace: MARKETPLACE });
    if (url.pathname === "/mcp" && request.method === "POST") return handleMcp(request);
    if (url.pathname === "/mcp") return json({ error: "Use JSON-RPC POST for this MCP endpoint." }, 405);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return json({ error: "Not found" }, 404);
  }
};
