# UWR Xpress Agent Discovery App

A standalone, read-only discovery interface for the official UWR Xpress marketplace.

## Official source of truth

- Project Listing: https://uwrxpress.uwaterregistry.io/ProjectListing
- Terms and Conditions: https://uwrxpress.uwaterregistry.io/TermsandConditions
- UWR Registry RoU Listing: https://www.uwaterregistry.io/RouListing

The app links to and attempts to embed the official UWR Xpress Project Listing. The marketplace remains authoritative for current project details, displayed prices, availability and checkout. If browser framing is blocked, the direct marketplace link remains available.

## Features

- Official UWR Xpress listing as the default project-discovery destination.
- Guided search brief for keyword, project type, location and vintage.
- Clear distinction between discovery guidance and live marketplace results.
- Explanation of UWR-confirmed account-free direct purchase-and-retire policy.
- Agent discovery metadata at `/.well-known/agent.json`.
- Read-only MCP endpoint implementation in `mcp.js`.

## Data limitations

No stable public JSON/API inventory feed has been confirmed for this app. It does not scrape, cache, mirror or fabricate project listings, prices or available RoUs. Search briefs are not live searches; visitors apply filters and inspect the current official marketplace themselves.

## Eligibility and transaction boundary

UWR confirms that a separate UWR Registry buyer account is not required for direct purchase-and-retire through UWR Xpress. UWR Xpress processes retirement, the retirement is recorded in UWR Registry, and a certificate is emailed to the purchaser. This is distinct from holding credits in a UWR buyer account.

The published UWR Xpress terms require buyers to be at least 18 years old and have legal capacity. This app is discovery-only: it does not collect payment information, create orders, purchase credits, initiate retirements, connect wallets or sign transactions. Users must independently review the official marketplace terms and eligibility requirements.

## Run locally

Requires Node.js 20+.

```sh
npm start
```

The server listens on port 8788 by default (or the hosting platform's `PORT`).

## Endpoints

- `GET /` — UWR Xpress discovery interface.
- `GET /health` — health check.
- `GET /.well-known/agent.json` — agent discovery metadata.
- `mcp.js` — read-only MCP tool definitions and handler. This file is a module, not yet exposed as a network MCP endpoint by the web server.

## Deployment

This repository addition does not deploy the app. Hosting, domain setup, live browser testing, iframe policy verification and production monitoring remain separate tasks.
