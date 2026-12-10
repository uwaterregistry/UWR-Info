# UWR Xpress MCP server (read-only)

Lets AI agents **search** UWR water stewardship projects and get an **indicative quote** for a quantity of RoUs. It cannot buy, retire, sign or move money, and has no tool that could. Purchase and retirement happen after the quote, at the UWR Xpress checkout and payment gateway, completed by the human buyer on https://uwrxpress.uwaterregistry.io/. Tokenization is not part of UWR Xpress; it is a separate Miti-X process and is out of scope here.

Zero dependencies. Node 20+.

## Tools

| Tool | Purpose |
|---|---|
| `search_uwrxpress_projects` | Filter live project records by keyword, type, location, vintage, min available RoUs |
| `get_uwrxpress_project` | One project's current record |
| `quote_uwrxpress_credits` | quantity x listed unit price, availability check, explicit list of what was *not* done (no reservation, no price hold, no order, no payment) |
| `explain_uwrxpress_buyer_policy` | Published eligibility and the account-free purchase-and-retire route |
| `get_uwrxpress_marketplace` | Official links |

Every data response carries `source`, `retrievedAt` and the official listing URL. A quote refuses to guess when the live record has no price.

## Run

```sh
npm test                 # 7 tests, uses fake fixture data only
npm start                # HTTP: POST http://127.0.0.1:8790/mcp
npm run stdio            # stdio, for local MCP clients
```

Claude Desktop / stdio clients: command `node`, args `["/path/to/uwrxpress-mcp/src/server.js","--stdio"]`, with the env vars below.

## Configure (all server-side; nothing is ever returned to an agent)

| Variable | Meaning |
|---|---|
| `UWR_API_TOKEN` | Bearer token for ProjectList (preferred: a least-privilege **read-only** identity) |
| `UWR_API_USER`, `UWR_API_PASSWORD`, `UWR_API_TENANCY` | Alternative: log in at runtime and refresh on 401 |
| `UWR_FIELD_MAP` | JSON mapping canonical field -> real key, e.g. `{"available":"balanceRoUs","price":"ratePerRoU"}` |
| `UWR_PROJECTLIST_BODY` | JSON body for ProjectList (default `{}`) |
| `UWR_CACHE_SECONDS` | In-memory cache, default 60 |
| `MCP_AUTH_TOKEN` | Require `Authorization: Bearer ...` on the HTTP endpoint |
| `MCP_ALLOWED_ORIGINS` | Comma-separated browser origins allowed (none by default) |
| `HOST`, `PORT` | Default `127.0.0.1:8790`. Put TLS in front before exposing publicly |

With no credentials configured, data tools return an error pointing to the official listing. They never invent data.

## Before this is live: validate against the real API

The ProjectList request/response schema has not been published (see `UWR-Info/mitix-uwr-agent-api.md`). The field names in `src/provider.js` are **guesses**, and the login response shape assumes an ASP.NET Boilerplate envelope. I could not reach the UWR API from my sandbox, so none of this has run against live data. Steps:

1. Set credentials, then `npm run probe`. It prints response **structure only** (keys, row count), never values.
2. Set `UWR_FIELD_MAP` so id, name, type, location, vintage, available, price and currency map to the real keys.
3. Confirm with UWR what `price` means (per RoU? currency? per vintage?) and whether the listing's availability is real-time. The quote is only as good as that field.
4. Ask UWR to confirm that API access for an automated agent is permitted and to issue a read-only service identity.
5. The legacy backend host contains "ucarbonregistry"; it is a technical literal and is kept as supplied. Agent-facing text says UWR / Universal Water Registry.

## Wording rules baked into the server

The server's instructions tell agents to describe the programme as water stewardship, not to claim that retiring an RoU makes anyone water neutral, and not to treat an RoU as a carbon credit or water right.

## Not built (deliberately)

Anything that executes a purchase or retirement. Those steps belong to the UWR Xpress checkout and payment gateway (purchase-and-retire, certificate emailed to the buyer), so the agent's job ends at search, quote and a hand-off link to the official listing. Tokenization (BurnAndTokenize, MitiW) is a Miti-X matter, not UWR Xpress, and is not in this server. If you later want an agent-initiated checkout, it needs UWR's documented order API, idempotency rules, HTTPS, written approval, and a human approval step for every payment.
