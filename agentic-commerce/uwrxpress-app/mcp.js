const LISTING = "https://uwrxpress.uwaterregistry.io/ProjectListing";
const TERMS = "https://uwrxpress.uwaterregistry.io/TermsandConditions";
const REGISTRY = "https://www.uwaterregistry.io/RouListing";

const tools = [
  {
    name: "get_uwrxpress_marketplace",
    description: "Return the official UWR Xpress Project Listing URL. This is the authoritative place to view current project listings, displayed prices and available RoUs. Do not infer or invent live inventory values; this tool does not scrape or cache the marketplace.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "prepare_uwrxpress_project_search",
    description: "Prepare a human-readable search brief for a person exploring UWR Xpress projects. It does not query the marketplace or return live results; the user must apply filters and inspect current project details on the official listing.",
    inputSchema: {
      type: "object",
      properties: {
        keyword: { type: "string", description: "Water activity, project name or other search phrase." },
        projectType: { type: "string", description: "Optional project type." },
        location: { type: "string", description: "Optional geography." },
        vintage: { type: "string", description: "Optional project vintage or year range." }
      },
      additionalProperties: false
    }
  },
  {
    name: "explain_uwrxpress_buyer_policy",
    description: "Explain UWR-confirmed purchase-and-retire account policy and published buyer eligibility. UWR confirms a separate UWR Registry buyer account is not required for the direct purchase-and-retire route; UWR Xpress processes retirement, records it in UWR Registry and emails the certificate. Published terms require buyers to be at least 18 and legally capable. Informational only; never initiate or guide a transaction.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  }
];

export function handleMcp(body) {
  const id = body.id ?? null;
  const ok = result => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (body.method === "initialize") return ok({
    protocolVersion: "2025-03-26",
    capabilities: { tools: {} },
    serverInfo: { name: "uwrxpress-agent-discovery", version: "1.0.0" }
  });
  if (body.method === "ping") return ok({});
  if (body.method === "tools/list") return ok({ tools });
  if (body.method !== "tools/call") return fail(-32601, "Method not found.");
  const name = body.params?.name;
  const args = body.params?.arguments ?? {};
  let value;
  if (name === "get_uwrxpress_marketplace") {
    value = {
      marketplace: "UWR Xpress",
      url: LISTING,
      registryListing: REGISTRY,
      authoritativeFor: ["current project listings", "displayed prices", "available RoUs", "project detail and checkout pages"],
      liveInventoryParsedByThisTool: false,
      mode: "discovery-only"
    };
  } else if (name === "prepare_uwrxpress_project_search") {
    const fields = ["keyword", "projectType", "location", "vintage"];
    const criteria = Object.fromEntries(fields.filter(k => typeof args[k] === "string" && args[k].trim()).map(k => [k, args[k].trim()]));
    value = {
      searchCriteria: criteria,
      searchBrief: Object.entries(criteria).map(([k,v]) => `${k}: ${v}`).join("\n") || "No filters specified. Browse all current UWR Xpress projects.",
      nextStep: "Open the official UWR Xpress Project Listing and apply its available filters.",
      url: LISTING,
      liveResultsReturned: false
    };
  } else if (name === "explain_uwrxpress_buyer_policy") {
    value = {
      separateUwrRegistryBuyerAccountRequiredForDirectPurchaseAndRetire: false,
      explanation: "UWR confirms that UWR Xpress can process direct purchase-and-retire without a separate UWR Registry buyer account. UWR Xpress processes the retirement, the event is recorded in UWR Registry, and the retirement certificate is emailed to the purchaser.",
      eligibility: "Published UWR Xpress terms require buyers to be at least 18 years old and have legal capacity.",
      terms: TERMS,
      transactionExecution: false
    };
  } else return fail(-32602, "Unknown tool.");
  return ok({ content: [{ type: "text", text: JSON.stringify(value) }] });
}
