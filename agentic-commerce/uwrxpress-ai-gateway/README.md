# UWR Xpress AI Gateway

A separate, read-only AI discovery gateway for public UWR and UWR Xpress information. It leaves the existing UWR Xpress website and its .NET marketplace application untouched.

## Architecture
- Cloudflare Worker serves the static website and API/MCP endpoints in one deployment.
- A free workers.dev hostname can be used initially; no UWR Xpress DNS or route changes are needed.
- Website: /
- Health: /health
- Agent metadata: /.well-known/agent.json
- JSON API: /api/v1
- MCP: /mcp (JSON-RPC POST)
- LLM discovery: /llms.txt

## Data integrity
The gateway does not scrape, cache, mirror or fabricate live listings, prices, quantities, vintage or availability. No stable public UWR Xpress inventory API/feed has been confirmed. The official Project Listing remains the source of truth:
https://uwrxpress.uwaterregistry.io/ProjectListing

UWR model descriptions are attributed to UWR and are not presented as independent verification of individual projects.

## Read-only MCP tools
- find_uwr_project_information: returns search hints and official listing URL; it does not claim to query live inventory.
- get_uwr_public_knowledge: returns curated explanations and source links.
- get_uwr_authoritative_sources: returns official source links.
- explain_marketplace_access_policy: explains the account-free route and 18+ eligibility; informational only.

## Transaction boundary
No checkout, payment, purchase preparation, purchase, credit retirement, wallet connection, signing, tokenization or trading tool is included. UWR Xpress terms require users to be at least 18 and have legal capacity.

## Quick deployment
1. A Cloudflare account owner connects uwaterregistry/UWR-Info to a new Workers project, or deploys this folder with Wrangler.
2. Set the project root to agentic-commerce/uwrxpress-ai-gateway.
3. Install dependencies with npm install.
4. Deploy with npm run deploy.
5. Cloudflare assigns a separate workers.dev hostname. Do not configure a route or DNS record on uwrxpress.uwaterregistry.io.
6. Verify /health, /.well-known/agent.json, /api/v1, /api/v1/knowledge, and MCP initialize/tools/list.

Official Cloudflare documentation:
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/
- https://developers.cloudflare.com/workers/wrangler/

## Status
The source and deployment configuration are prepared in this repository. It is not live until an account owner connects/deploys it. A GitHub merge alone does not deploy the Worker.
