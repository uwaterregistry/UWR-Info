# MitiW read-only agent service

A companion service for the UWR-Info MitiW documentation. It exposes a read-only REST API and a stdio MCP server for compatible AI clients.

## Identifiers

- Polygon PoS, chain ID 137
- MitiW token: `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`
- QuickSwap MitiW/USDT pool: `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`

## REST API

- `GET /health`
- `GET /api/mitiw/reference`
- `GET /api/mitiw/pool`
- `GET /api/mitiw/trades?limit=10`
- `GET /api/mitiw/liquidity-events?fromBlock=...&toBlock=...`
- `GET /api/mitiw/report`

Pool and trade snapshots use the GeckoTerminal public API. Its documentation states that API responses are cached for about one minute and are updated shortly after confirmed transactions, subject to network availability. Public API rate limits apply. See https://api.geckoterminal.com/docs/index.html.

### Direct liquidity-event monitoring

Set `POLYGON_RPC_URL` to an approved Polygon JSON-RPC endpoint to enable direct `eth_getLogs` reads for the pool address. Without it, the endpoint returns `not_configured` rather than guessing from swaps. The initial implementation scans a bounded block range and surfaces candidate Mint/Burn-style events. Before attributing any event to the 100% buy-side policy, verify the pool's actual protocol/version, event semantics, transaction trace, token flows and resulting pool reserves or positions.

## MCP server

Build, then configure an MCP-compatible client to launch:

```bash
npm install
npm run build
node dist/mcp.js
```

Tools:
- `get_mitiw_reference`
- `get_pool_snapshot`
- `get_recent_pool_trades`
- `get_pool_liquidity_events`
- `build_mitiw_evidence_report`

## Local development

```bash
npm install
npm run build
npm start
```

The API listens on `PORT` (default 3000).

## Render deployment

This repository includes `render.yaml`. Create a Web Service from this repository and configure `POLYGON_RPC_URL` as a secret environment variable. A public RPC URL is not embedded in source control.

## Commerce and safety boundary

This is neutral, read-only market information. It does not block a user from independently visiting a market, but it does not recommend buying or selling and does not connect wallets, request approvals, sign transactions, execute swaps, transfer assets, or add/remove liquidity. Any future payment-for-data (x402) layer must remain separate from pool operations. An x402 payment for API access is not a MitiW purchase and is not a liquidity contribution.

The stated 100% buy-side allocation is presented as a policy claim, not as verified execution. Publish actual allocation status only after transaction-level evidence is reconciled.
