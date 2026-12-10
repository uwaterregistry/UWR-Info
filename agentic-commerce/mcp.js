// Read-only MCP tool layer for UWR Xpress. Purchase and purchase-and-retire
// happen at the marketplace checkout/payment gateway, by the human buyer; no tool
// here can buy, retire, sign, or move anything. Quotes are indicative arithmetic only.

import { isConfigured, loadProjects } from "./provider.js";

export const LINKS = {
  listing: "https://uwrxpress.uwaterregistry.io/ProjectListing",
  terms: "https://uwrxpress.uwaterregistry.io/TermsandConditions",
  registry: "https://www.uwaterregistry.io/RouListing",
};

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };
const str = description => ({ type: "string", description });

export const tools = [
  {
    name: "search_uwrxpress_projects",
    description: "Search live UWR water stewardship project records (rainwater harvesting, groundwater recharge, wastewater reuse, etc.) by keyword, type, location, vintage or minimum available RoUs. Returns source-linked records with a retrieval timestamp. Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        keyword: str("Free text matched against project name, type and location."),
        projectType: str("Project type, e.g. 'rainwater harvesting'."),
        location: str("Geography substring, e.g. 'Telangana'."),
        vintage: str("Vintage year, e.g. '2025'."),
        minAvailable: { type: "number", description: "Only projects with at least this many RoUs available." },
        limit: { type: "integer", minimum: 1, maximum: 50, description: "Max results (default 10)." },
      },
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "get_uwrxpress_project",
    description: "Get one project's current record by projectId (as returned by search). Always confirm details on the official project page before relying on them.",
    inputSchema: { type: "object", properties: { projectId: str("Project id from search results.") }, required: ["projectId"], additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: "quote_uwrxpress_credits",
    description: "Return an INDICATIVE quote for a quantity of RoUs from a project: quantity x currently listed unit price, with an availability check. It does not reserve inventory, hold the price, add fees or taxes, create an order, or take payment. Purchase and retirement happen only on the official marketplace, by the human buyer.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: str("Project id from search results."),
        quantity: { type: "number", exclusiveMinimum: 0, description: "Number of RoUs." },
        vintage: str("Vintage year, if the project lists several."),
      },
      required: ["projectId", "quantity"],
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "explain_uwrxpress_buyer_policy",
    description: "Explain published UWR Xpress buyer eligibility and the purchase-and-retire route. Informational only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: "get_uwrxpress_marketplace",
    description: "Official UWR Xpress and UWR Registry links. These pages are authoritative for live listings, prices and checkout.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: readOnly,
  },
];

const NOT_CONFIGURED = {
  error: "Live project data is not configured on this server (no UWR API credentials or token).",
  action: "Send the user to the official listing instead.",
  officialListing: LINKS.listing,
};

const norm = s => String(s ?? "").toLowerCase();
const has = (hay, needle) => norm(hay).includes(norm(needle));

function provenance(cache) {
  return { source: cache.source, retrievedAt: cache.retrievedAt, officialListing: LINKS.listing, registry: LINKS.registry };
}

async function search(args) {
  const cache = await loadProjects();
  const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 50);
  const rows = cache.rows.filter(p =>
    (!args.keyword || [p.name, p.projectType, p.location].some(f => has(f, args.keyword))) &&
    (!args.projectType || has(p.projectType, args.projectType)) &&
    (!args.location || has(p.location, args.location)) &&
    (!args.vintage || p.vintage === String(args.vintage)) &&
    (args.minAvailable === undefined || (p.availableRoUs ?? 0) >= args.minAvailable));
  return {
    totalMatches: rows.length,
    returned: Math.min(rows.length, limit),
    projects: rows.slice(0, limit),
    ...provenance(cache),
    caution: "Listings, prices and availability change. Verify on the official project page before any decision.",
  };
}

async function getProject(args) {
  const cache = await loadProjects();
  const matches = cache.rows.filter(p => p.projectId === String(args.projectId));
  if (!matches.length) return { found: false, projectId: String(args.projectId), ...provenance(cache) };
  return { found: true, records: matches, ...provenance(cache) };
}

async function quote(args) {
  const cache = await loadProjects();
  const q = Number(args.quantity);
  if (!(q > 0)) return { quotable: false, reason: "quantity must be greater than zero." };
  let matches = cache.rows.filter(p => p.projectId === String(args.projectId));
  if (args.vintage) matches = matches.filter(p => p.vintage === String(args.vintage));
  if (!matches.length) return { quotable: false, reason: "No matching project/vintage in the current listing.", ...provenance(cache) };
  if (matches.length > 1) return { quotable: false, reason: "Several vintages match; specify vintage.", vintages: matches.map(m => m.vintage), ...provenance(cache) };
  const p = matches[0];
  if (p.unitPrice === undefined) return { quotable: false, reason: "No unit price found in the live record. Do not estimate; check the official listing.", project: p, ...provenance(cache) };
  const subtotal = Math.round(q * p.unitPrice * 100) / 100;
  return {
    quotable: true,
    indicative: true,
    projectId: p.projectId,
    projectName: p.name,
    vintage: p.vintage,
    quantityRoUs: q,
    unitPrice: p.unitPrice,
    currency: p.currency ?? "unspecified",
    indicativeSubtotal: subtotal,
    availableAtRetrieval: p.availableRoUs,
    withinListedAvailability: p.availableRoUs === undefined ? "unknown" : q <= p.availableRoUs,
    notIncluded: ["fees", "taxes", "payment-provider charges", "currency conversion"],
    notDone: ["no inventory reserved", "price not held", "no order created", "no payment taken", "no retirement started (retirement happens at checkout, after payment)"],
    nextStep: "The human buyer reviews the official project page and terms, then completes purchase/retirement on UWR Xpress themselves.",
    checkout: LINKS.listing,
    terms: LINKS.terms,
    unitNote: "UWR describes an RoU as typically one cubic metre of groundwater-equivalent water conserved, harvested, saved or recharged under the UWR RoU Standard; the exact basis depends on the project record. An RoU is not a carbon credit or a water right, and retiring it does not transfer physical water to the buyer.",
    ...provenance(cache),
  };
}

const policy = () => ({
  separateUwrRegistryBuyerAccountRequiredForDirectPurchaseAndRetire: false,
  explanation: "Per UWR, a buyer does not need a separate UWR Registry buyer account to purchase and retire RoUs directly via UWR Xpress. UWR Xpress processes the retirement, it is publicly recorded in the UWR Registry, and the certificate is emailed to the purchaser.",
  eligibility: "Published terms require buyers to be at least 18 and have legal capacity. Payment-provider and other eligibility requirements still apply.",
  terms: LINKS.terms,
  transactionExecution: false,
});

const marketplace = () => ({
  marketplace: "UWR Xpress", listing: LINKS.listing, terms: LINKS.terms, registry: LINKS.registry,
  authoritativeFor: ["current listings", "displayed prices", "available RoUs", "checkout"],
  mode: "read-only",
});

const handlers = {
  search_uwrxpress_projects: search,
  get_uwrxpress_project: getProject,
  quote_uwrxpress_credits: quote,
  explain_uwrxpress_buyer_policy: async () => policy(),
  get_uwrxpress_marketplace: async () => marketplace(),
};
const needsData = new Set(["search_uwrxpress_projects", "get_uwrxpress_project", "quote_uwrxpress_credits"]);

const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];

export async function handleMcp(body) {
  const id = body?.id;
  const isNotification = id === undefined || id === null;
  const ok = result => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

  if (typeof body?.method !== "string") return fail(-32600, "Invalid request.");
  if (isNotification) return null; // notifications (e.g. notifications/initialized) get no response

  switch (body.method) {
    case "initialize": {
      const asked = body.params?.protocolVersion;
      return ok({
        protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
        capabilities: { tools: {} },
        serverInfo: { name: "uwrxpress-mcp", version: "0.1.0" },
        instructions: "Read-only. Search and quote UWR Xpress water stewardship projects. Never claim a purchase or retirement happened. Tokenization is not part of UWR Xpress (it is a separate Miti-X process). Quotes are indicative; the human buyer completes any transaction on the official marketplace. Describe the programme as water stewardship; do not say purchasing an RoU makes anyone water neutral.",
      });
    }
    case "ping": return ok({});
    case "tools/list": return ok({ tools });
    case "tools/call": {
      const name = body.params?.name;
      const fn = handlers[name];
      if (!fn) return fail(-32602, "Unknown tool.");
      const text = v => ({ content: [{ type: "text", text: JSON.stringify(v, null, 2) }] });
      if (needsData.has(name) && !isConfigured()) return ok({ ...text(NOT_CONFIGURED), isError: true });
      try {
        return ok(text(await fn(body.params?.arguments ?? {})));
      } catch (e) {
        // Messages from provider.js never include credentials or tokens.
        return ok({ ...text({ error: String(e.message), officialListing: LINKS.listing }), isError: true });
      }
    }
    default: return fail(-32601, "Method not found.");
  }
}
