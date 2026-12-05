# Miti-X Agentic Commerce Gateway

A read-only prototype connecting UWR project discovery, Miti-X product documentation, and QuickSwap market-data discovery.

## Safety and scope
- Read-only only: no wallet connection, order submission, token approvals, swap execution, signing, minting, retirement, or purchases.
- UWR is the project/registry discovery source: https://www.uwaterregistry.io/
- Miti-X product and tokenization information: https://www.miti-x.io/
- QuickSwap is linked for independent user research; this app does not connect to its trading interface.
- MitiW Polygon token reference: `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`
- Supplied pool reference (unverified; confirm current pool identity and status before use): `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`

## Run locally
Requires Node.js 20+.

```sh
cp .env.example .env
npm start
```

The project-list adapter requires server-side API credentials and the exact ProjectList request/response schema to be confirmed with the API owner. Never commit credentials or bearer tokens.

## HTTP routes
- `GET /` — discovery UI
- `GET /health` — health and read-only mode
- `GET /api/token` — static MitiW token reference
- `GET /api/market/pool` — reads a configured public market-data URL; returns unavailable if not configured
- `GET /api/projects` — read-only UWR project listing (requires adapter configuration)

## MCP
`POST /mcp` exposes read-only tools:
- `get_mitiw_token_reference`
- `get_mitiw_pool_market_data`
- `search_uwr_projects` (only when UWR API schema/configuration is completed)

## Market-data configuration
Set `QUICKSWAP_POOL_DATA_URL` to a trusted public read-only pool-data endpoint after validating its provider, response schema, network, pool address, quote currency and update time. The app does not infer a USDT pair merely from a token name or a pool address.

## Production checklist
1. Confirm the MitiW token contract and decimals from authoritative Polygon contract data.
2. Confirm the actual USDT contract on Polygon and verify the pool's token0/token1 addresses.
3. Confirm that the pool is active and that liquidity and price data are current.
4. Validate API response fields and add rate limits, timeouts and caching.
5. Have the API owner confirm ProjectList method, request payload, auth response shape, pagination and response wrapper.
6. Keep transaction and wallet capabilities out of this read-only agent gateway.
