import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { buildEvidenceReport, getBenchmark, getLiquidityEvents, getPoolSnapshot, getRecentTrades, getReference } from "./data.js";

export function createMcpServer() {
  const server = new McpServer({ name: "uwr-mitiw-readonly", version: "1.1.0" });
  server.tool("get_mitiw_reference", "Return MitiW Polygon token and QuickSwap pool identifiers, official sources and policy caveats. Informational only.", {}, async () => ({
    content: [{ type: "text", text: JSON.stringify(getReference(), null, 2) }]
  }));
  server.tool("get_mitiw_benchmark", "Return the published Australian allocation-trade VWAP benchmark, calculation, observation date and carry-forward status. Informational only.", {}, async () => ({
    content: [{ type: "text", text: JSON.stringify(await getBenchmark(), null, 2) }]
  }));
  server.tool("get_pool_snapshot", "Retrieve timestamped public market data for the MitiW/USDT QuickSwap pool. Does not execute trades.", {}, async () => ({
    content: [{ type: "text", text: JSON.stringify(await getPoolSnapshot(), null, 2) }]
  }));
  server.tool("get_recent_pool_trades", "Retrieve recent indexed pool trades. A trade is not evidence of a liquidity deposit.", { limit: z.number().int().min(1).max(25).optional() }, async ({ limit }) => ({
    content: [{ type: "text", text: JSON.stringify(await getRecentTrades(limit ?? 10), null, 2) }]
  }));
  server.tool("get_pool_liquidity_events", "Read candidate Mint/Burn pool events from Polygon JSON-RPC. Requires POLYGON_RPC_URL. Does not initiate transactions.", { fromBlock: z.number().int().nonnegative().optional(), toBlock: z.number().int().nonnegative().optional() }, async ({ fromBlock, toBlock }) => ({
    content: [{ type: "text", text: JSON.stringify(await getLiquidityEvents(fromBlock, toBlock), null, 2) }]
  }));
  server.tool("build_mitiw_evidence_report", "Build a timestamped report combining pool snapshot, trades and candidate liquidity events, with verification limitations.", {}, async () => ({
    content: [{ type: "text", text: JSON.stringify(await buildEvidenceReport(), null, 2) }]
  }));
  server.tool("check_under_1_usdt_size", "Read-only hypothetical notional-size check and aggregate known-liquidity threshold status. Does not estimate slippage or execute/authorize transactions.", { notionalUsd: z.number().nonnegative().optional() }, async ({ notionalUsd }) => ({
    content: [{ type: "text", text: JSON.stringify(await getUnderOneUsdtIndicator(notionalUsd ?? 1), null, 2) }]
  }));
  return server;
}

export async function connectMcpHttp(req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse, body: unknown) {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);
  await transport.handleRequest(req, res, body);
}

const server = createMcpServer();
await server.connect(new StdioServerTransport());
