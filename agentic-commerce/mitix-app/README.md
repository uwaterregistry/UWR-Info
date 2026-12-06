# Miti-X Agentic Commerce Gateway

A read-only prototype connecting UWR project discovery, Miti-X product documentation, and QuickSwap market-reference discovery.

## Safety and scope
- Read-only only: no wallet connection, order submission, token approvals, swap execution, signing, minting, retirement, or purchases.
- UWR is the project/registry discovery source: https://www.uwaterregistry.io/
- Miti-X product and tokenization information: https://www.miti-x.io/
- QuickSwap is linked for independent user research; this app does not connect to its trading interface.

## UWR Xpress live inventory source

- Official listing: [UWR Xpress Project Listing](https://uwrxpress.uwaterregistry.io/ProjectListing).
- The public page displays project names, descriptions, listed prices and available RoUs, with keyword, project-type and vintage filters.
- The page is the current inventory source of truth. Listings, prices and available quantities can change.
- The page inspection did not establish a stable public JSON/API feed. The app therefore links directly to the live page and exposes its source metadata at `GET /api/inventory/source`; it does not scrape or cache inventory as if it were live structured data.
- MCP tool: `get_uwrxpress_inventory_source`.
- No checkout, payment, purchase or credit-retirement operation is exposed.


## UWR Xpress buyer-account policy and eligibility

UWR confirms that a purchaser does **not** need to create or maintain a separate UWR Registry buyer account to purchase and retire UWR RoUs directly through UWR Xpress. For this purchase-and-retire route, UWR Xpress processes the retirement on the purchaser's behalf; the retirement is publicly recorded in the UWR Registry and the retirement certificate is emailed to the purchaser. This is distinct from choosing to hold purchased credits in a UWR buyer account.

The published [UWR Xpress Terms and Conditions](https://uwrxpress.uwaterregistry.io/TermsandConditions) state that buyers must be at least 18 years old and have legal capacity to enter the terms. The account-free Registry retirement route does not waive age, legal-capacity, payment-provider or other eligibility requirements. This prototype remains discovery-only and does not provide purchase, payment or retirement instructions or execution.

## MitiW / USDT market reference
- Network: Polygon (chain ID 137).
- MitiW token: `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`.
- Polygon USDT token: `0xc2132D05D31c914a87C6611C10748AEb04B58e8F`.
- QuickSwap route preset: [MitiW → USDT](https://dapp.quickswap.exchange/swap?type=best&from=0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a&to=0xc2132D05D31c914a87C6611C10748AEb04B58e8F&chainId=137).
- Route type: `best`.
- Supplied pool reference: `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617` (unverified).

**Important:** The QuickSwap URL preselects MitiW as the `from` token and USDT as the `to` token. It is a route/interface link, not evidence that an active MitiW/USDT pool exists, that liquidity is available, or that a live quote is executable. This prototype marks pair identity, pool identity, liquidity and price as unverified/unavailable until checked against a trusted read-only Polygon data source.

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
- `GET /api/inventory/source` — official UWR Xpress live-inventory source metadata and link
- `GET /api/market/pair` — static MitiW/USDT pair reference and QuickSwap route URL
- `GET /api/market/pool` — reads a configured public market-data URL; returns unavailable if not configured
- `GET /api/projects` — read-only UWR project listing (requires adapter configuration)

## MCP
`POST /mcp` exposes read-only tools:
- `get_uwrxpress_inventory_source`
- `get_mitiw_token_reference`
- `get_mitiw_pair_reference`
- `get_mitiw_pool_market_data`
- `search_uwr_projects` (only when UWR API schema/configuration is completed)

## Market-data configuration
Set `QUICKSWAP_POOL_DATA_URL` to a trusted public read-only pool-data endpoint after validating its provider, response schema, network, pool address, quote currency and update time. The app does not infer a USDT pair merely from a token name or a route URL.

## Production checklist
1. Confirm the MitiW token contract and decimals from authoritative Polygon contract data.
2. Confirm the Polygon USDT contract and verify the pool's token0/token1 addresses.
3. Confirm that the pool is active and that liquidity, price and quote data are current.
4. Validate API response fields and add rate limits, timeouts and caching.
5. Have the API owner confirm ProjectList method, request payload, auth response shape, pagination and response wrapper.
6. Keep transaction and wallet capabilities out of this read-only agent gateway.
