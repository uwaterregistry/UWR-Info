import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

process.env.UWR_FIXTURE_FILE = fileURLToPath(new URL("./fixture.json", import.meta.url));
const { handleMcp, tools } = await import("../src/mcp.js");

const call = async (name, args) => {
  const r = await handleMcp({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
  return { isError: r.result.isError, data: JSON.parse(r.result.content[0].text) };
};

test("initialize negotiates version; notifications get no reply", async () => {
  const r = await handleMcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } });
  assert.equal(r.result.protocolVersion, "2025-03-26");
  assert.equal(await handleMcp({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
});

test("every tool is declared read-only", () => {
  for (const t of tools) assert.equal(t.annotations.readOnlyHint, true);
  assert.ok(!tools.some(t => /(^|_)(buy|purchase|retire|tokenize|pay|swap|wallet|transfer|sign)(_|$)/i.test(t.name)));
});

test("search filters and labels provenance", async () => {
  const { data } = await call("search_uwrxpress_projects", { keyword: "recharge" });
  assert.equal(data.totalMatches, 1);
  assert.equal(data.projects[0].projectId, "9002");
  assert.match(data.source, /TEST DATA/);
  assert.ok(data.retrievedAt);
});

test("location is assembled from parts when absent", async () => {
  const { data } = await call("get_uwrxpress_project", { projectId: "9001" });
  assert.equal(data.records[0].location, "Testville, Sampleland");
});

test("quote is indicative arithmetic with explicit non-actions", async () => {
  const { data } = await call("quote_uwrxpress_credits", { projectId: "9001", quantity: 100 });
  assert.equal(data.quotable, true);
  assert.equal(data.indicativeSubtotal, 250);
  assert.equal(data.withinListedAvailability, true);
  assert.ok(data.notDone.includes("no order created"));
});

test("quote flags over-availability and refuses to guess missing price", async () => {
  const over = (await call("quote_uwrxpress_credits", { projectId: "9002", quantity: 500 })).data;
  assert.equal(over.withinListedAvailability, false);
  const noPrice = (await call("quote_uwrxpress_credits", { projectId: "9003", quantity: 5 })).data;
  assert.equal(noPrice.quotable, false);
  assert.equal(noPrice.indicativeSubtotal, undefined);
});

test("bad input and unknown tools fail safely", async () => {
  assert.equal((await call("quote_uwrxpress_credits", { projectId: "9001", quantity: -3 })).data.quotable, false);
  const r = await handleMcp({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "purchase_credits", arguments: {} } });
  assert.equal(r.error.code, -32602);
});
