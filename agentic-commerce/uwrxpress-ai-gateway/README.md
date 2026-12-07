# UWR Xpress AI Gateway

A separate, read-only AI discovery gateway for public UWR and UWR Xpress information. It leaves the existing UWR Xpress website and its .NET marketplace application untouched.

## Fast free hosting: GitHub Pages
The static website and machine-readable discovery files are deployed from this folder's `public/` directory using GitHub Actions.

Expected project-site URL after Pages is enabled:
`https://uwaterregistry.github.io/UWR-Info/`

Static routes:
- Website: /
- Agent metadata: /.well-known/agent.json
- JSON catalog: /api/v1/catalog.json
- JSON knowledge: /api/v1/knowledge.json
- JSON source directory: /api/v1/sources.json
- LLM discovery: /llms.txt

GitHub Pages uses a repository subpath, so links in the static website are relative. The deployment workflow publishes only this gateway's `public/` directory.

## Important capability limitation
GitHub Pages is static hosting. It cannot run the Node.js Worker, a dynamic query API, or a live MCP JSON-RPC server. The `src/worker.js` and Wrangler configuration are retained as the separate backend implementation for a future host that supports server-side execution. Do not advertise MCP as live until that backend is separately deployed and tested.

## Data integrity
The gateway does not scrape, cache, mirror or fabricate live listings, prices, quantities, vintage or availability. No stable public UWR Xpress inventory API/feed has been confirmed. The official Project Listing remains the source of truth:
https://uwrxpress.uwaterregistry.io/ProjectListing

UWR model descriptions are attributed to UWR and are not presented as independent verification of individual projects.

## Transaction boundary
No checkout, payment, purchase preparation, purchase, credit retirement, wallet connection, signing, tokenization or trading tool is included. UWR Xpress terms require users to be at least 18 and have legal capacity.

## Enable GitHub Pages
1. Merge the gateway PR into `main`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. The workflow `.github/workflows/deploy-uwrxpress-gateway.yml` will publish the gateway folder after a push to main.
5. Visit `https://uwaterregistry.github.io/UWR-Info/` and test the links listed above.

No Cloudflare account, custom domain, DNS change, or UWR Xpress website change is needed.

## Future MCP/API backend
A live MCP server and dynamic API require a serverless/runtime host. The Worker implementation is in `src/worker.js` with Wrangler configuration in `wrangler.toml`; it is not deployed by GitHub Pages. The public GitHub Pages site can remain the permanent documentation and discovery front door even if a separate backend is added later.
