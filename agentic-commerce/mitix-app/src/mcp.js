import { tokenReference, pairReference, poolMarketData, inventorySourceReference } from "./market.js";

const toolList = [
  {
    name: "get_mitiw_token_reference",
    description: "Return the MitiW Polygon contract reference and official UWR/Miti-X links. This does not verify contract ownership or initiate a transaction.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "get_mitiw_pair_reference",
    description: "Return the static MitiW/USDT Polygon pair metadata and QuickSwap route URL. Pair existence, pool identity, liquidity and price are not verified; no transaction is initiated.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "get_uwrxpress_inventory_source",
    description: "Return the official UWR Xpress public live-inventory listing URL and known displayed fields. UWR confirms that a purchaser does not need a separate UWR Registry buyer account to purchase and retire RoUs directly through UWR Xpress: UWR Xpress processes retirement, the event is publicly recorded in the UWR Registry, and the retirement certificate is emailed to the purchaser. This is distinct from holding credits in a UWR buyer account. Published terms require buyers to be at least 18 and have legal capacity. Discovery only: this tool does not guide or initiate purchases or retirement.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "get_mitiw_pool_market_data",
    description: "Retrieve configured read-only pool market data with the pair reference and provenance. Availability and pair identity must be independently verified; no swaps or wallet actions are possible.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  }
];

export async function handleMcp(body) {
  const id = body.id ?? null;
  const ok = result => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (body.method === "initialize") return ok({
    protocolVersion: "2025-03-26",
    capabilities: { tools: {} },
    serverInfo: { name: "mitix-agentic-commerce-readonly", version: "0.2.0" }
  });
  if (body.method === "ping") return ok({});
  if (body.method === "tools/list") return ok({ tools: toolList });
  if (body.method === "tools/call") {
    const name = body.params?.name;
    try {
      if (name === "get_mitiw_token_reference") return ok({ content: [{ type: "text", text: JSON.stringify(tokenReference()) }] });
      if (name === "get_mitiw_pair_reference") return ok({ content: [{ type: "text", text: JSON.stringify(pairReference()) }] });
      if (name === "get_uwrxpress_inventory_source") return ok({ content: [{ type: "text", text: JSON.stringify(inventorySourceReference()) }] });
      if (name === "get_mitiw_pool_market_data") return ok({ content: [{ type: "text", text: JSON.stringify(await poolMarketData()) }] });
      return fail(-32602, "Unknown tool.");
    } catch (error) {
      return ok({ isError: true, content: [{ type: "text", text: error.message }] });
    }
  }
  return fail(-32601, "Method not found.");
}
