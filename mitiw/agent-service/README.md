# MitiW read-only agent service

A companion service for UWR-Info. It exposes a read-only REST API and a stateless, remotely accessible MCP endpoint using Streamable HTTP. A local stdio MCP mode is also retained for development.

## Identifiers
- Polygon PoS, chain ID 137
- MitiW token: `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`
- QuickSwap MitiW/USDT pool: `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`

## REST API
- `GET /health`
- `GET /api/mitiw/reference`
- `GET /api/mitiw/benchmark`
- `GET /api/mitiw/pool`
- `GET /api/mitiw/trades?limit=10`
- `GET /api/mitiw/liquidity-events?fromBlock=...&toBlock=...`
- `GET /api/mitiw/report`
- `GET /api/mitiw/size-check?notionalUsd=1` — read-only hypothetical notional-size check; default is 1 USDT-equivalent USD.

## Remote MCP
After deployment, configure an MCP client with the service URL plus `/mcp` using Streamable HTTP. The endpoint is stateless and accepts MCP JSON-RPC POST requests. It exposes these six tools:
- `get_mitiw_reference`
- `get_mitiw_benchmark`
- `get_pool_snapshot`
- `get_recent_pool_trades`
- `get_pool_liquidity_events`
- `build_mitiw_evidence_report`
- `check_under_1_usdt_size`

For local stdio testing: `npm install && npm run build && node dist/mcp.js`.

## Daily allocation-trade VWAP benchmark

The benchmark record is published at `../benchmark/latest.json` and exposed through `/api/mitiw/benchmark` and MCP tool `get_mitiw_benchmark`. The GitHub Actions workflow checks daily at 00:00 IST (18:30 UTC). It accepts only BOM allocation-trade VWAP, excludes entitlement-trade VWAP, converts AUD/ML to USD/kL, applies the documented weighted formula and floors the reference price to four decimal places. If no newer dated observation is available, it carries forward the last known allocation observation and labels it. AUD/USD is refreshed independently where available and otherwise carried forward.

Configure the repository Actions variable `BOM_ALLOCATION_CSV_URL` with the official BOM allocation-trade CSV export URL (or the BOM publisher's official Tableau CSV export URL). The feed must provide a date and either a direct VWAP column or allocation-trade price plus ML volume columns. The workflow deliberately does not guess a source URL or substitute entitlement prices. Until that variable is configured and a valid observation is received, the published record remains `awaiting_official_feed`. The parser/formula self-tests run in CI without external data.

## Data and limitations
Pool/trade snapshots use GeckoTerminal public API v2. Set `POLYGON_RPC_URL` as a private hosting environment variable to enable direct Polygon `eth_getLogs` reads. Set `MITIW_CEX_LIQUIDITY_URL` to an operator-maintained JSON feed shaped as `{ "venues": [{ "venue": "exchange-name", "liquidityUsd": 12345, "checkedAt": "ISO-8601", "sourceUrl": "https://..." }] }` to include CEX liquidity. Without it, the liquidity threshold check explicitly reports DEX-only partial coverage and cannot claim full cross-venue aggregation. Without it, liquidity-event responses explicitly report `not_configured`. Mint/Burn-style events are candidate events only; verify pool type, event semantics, transaction traces, token flows and resulting reserves/positions before attributing a liquidity contribution.

The under-1-USDT size indicator is a hypothetical notional cap check, not a slippage or execution-success estimate. It is hidden when known aggregated liquidity reaches US$100,000. DEX liquidity is indexed through GeckoTerminal; CEX liquidity is included only when a configured feed is supplied. Until that feed is configured and its venue coverage is validated, the threshold status is explicitly provisional and DEX-only. The service is read-only. It does not connect wallets, request approvals, sign transactions, execute swaps, transfer assets, or add/remove liquidity. It provides neutral factual information, not a recommendation to buy or sell. The stated 100% buy-side allocation is a policy claim and is not certified by the service without transaction-level reconciliation.

## Render
The blueprint's `rootDir` points to this folder. Create a Web Service from the repository using the committed `render.yaml`. The service URL is not known until Render creates it. Add `POLYGON_RPC_URL` as a secret only if direct event monitoring is required.
