import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = process.env.MITIW_SERVICE_URL ?? "http://127.0.0.1:3000";
const expected = [
  "get_mitiw_reference",
  "get_mitiw_benchmark",
  "get_pool_snapshot",
  "get_recent_pool_trades",
  "get_pool_liquidity_events",
  "build_mitiw_evidence_report",
  "check_under_1_usdt_size"
];
const client = new Client({ name: "mitiw-service-smoke-test", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(new URL(`${base}/mcp`));
try {
  await client.connect(transport);
  const listed = await client.listTools();
  const names = listed.tools.map((tool) => tool.name);
  for (const name of expected) {
    if (!names.includes(name)) throw new Error(`Missing MCP tool: ${name}`);
    const result = await client.callTool({ name, arguments: name === "get_recent_pool_trades" ? { limit: 1 } : name === "check_under_1_usdt_size" ? { notionalUsd: 0.5 } : {} });
    if (result.isError) throw new Error(`MCP tool failed: ${name}: ${JSON.stringify(result.content)}`);
    process.stdout.write(`PASS MCP ${name}
`);
  }
} finally {
  await client.close();
}
