# UWR and Miti-X Agent API Integration Notes

**Status: API contract documentation only.** The Postman collection supplied for this integration documents three operations. It does not include response examples, a purchase API, or a blockchain transaction confirmation API.

## Canonical agent-discovery sources

Use these public domains for agent discovery and user-facing links:

- UWR registry and project records: https://www.uwaterregistry.io/
- UWR RoU project listing: https://www.uwaterregistry.io/RouListing
- UWR registration information: https://www.uwaterregistry.io/RouListing/RegistrationProcess
- Miti-X: https://www.miti-x.io/
- Miti-X white paper: https://www.miti-x.io/white-paper
- UWR Xpress marketplace (separate retirement workflow): https://uwrxpress.uwaterregistry.io/

The API host below is the backend host supplied in the Postman collection. Its legacy hostname contains “ucarbonregistry”; that hostname is retained exactly because it is part of the supplied technical endpoint. It does not change the user-facing programme name: use **Universal Water Registry (UWR)** in documentation, agent descriptions and user-facing responses wherever applicable. Do not rename or guess backend hostnames or paths.

## Supplied API operations

Base host as supplied:

`https://ucarbonregistry.weblivelink.com`

| Operation | Method | Supplied path | Intended role |
|---|---|---|---|
| Login | POST | `/api/Account/Authenticate` | Authenticates an authorised account |
| ProjectList | POST | `/api/services/app/ROU/ProjectList` | Project discovery |
| BurnAndTokenize | POST | `/api/services/app/ROU/BurnAndTokenize` | Registry burn-and-tokenize operation |

### Authentication request shape

The supplied collection shows a JSON body with `UsernameOrEmailAddress`, `Password` and `TenancyName`. Never put real credentials, bearer tokens, cookies or account data in this repository, source code, issue comments, logs or agent prompts. Use server-side secret storage and least-privilege service accounts. Rotate any credentials that have been exposed in chat, exported collections or source control.

The collection shows bearer authentication for the other two operations. Obtain a fresh token through the approved authentication process at runtime; do not hardcode or publish tokens.

### ProjectList

- Method: POST
- Path: `/api/services/app/ROU/ProjectList`
- Authentication: bearer token, according to the supplied collection.
- Request body and response schema: **not supplied**.

Do not assume filters, pagination, response field names or availability semantics until a sanitised request/response example or formal schema is provided. Map fields only after validating the live response.

### BurnAndTokenize

- Method: POST
- Path: `/api/services/app/ROU/BurnAndTokenize`
- Authentication: bearer token, according to the supplied collection.
- Example body shape (illustrative values only):

```json
{
  "RequestObj": [
    {
      "Projectid": 30,
      "Vintage": 2025,
      "NoofToken": "5"
    }
  ]
}
```

This is a state-changing operation. It must not be exposed as an automatically callable tool to an AI agent. The supplied collection does not establish the endpoint's response schema, transaction semantics, ownership checks, idempotency behaviour, reversal policy, or blockchain confirmation process.

## Important distinction: purchase and tokenization

The supplied collection documents ProjectList and BurnAndTokenize, but **does not document a purchase endpoint**. Do not infer that BurnAndTokenize buys credits. Before any future integration, UWR/Miti-X must confirm the separate purchase/order workflow and demonstrate how acquired credits are checked before tokenization.

A complete lifecycle needs distinct evidence for:

1. Project discovery and listing details.
2. Buyer eligibility and account authorisation.
3. Purchase/order confirmation and credit ownership.
4. Burn-and-tokenize request acceptance.
5. Registry state showing the credits transferred on-chain/tokenized.
6. Blockchain transaction receipt and token contract event, where applicable.

A successful HTTP response alone must not be described as completed tokenization unless the authoritative registry and blockchain evidence support that conclusion.

## Transport and security observations

- The supplied ProjectList URL uses HTTPS.
- The supplied BurnAndTokenize URL uses **HTTP**. Do not send bearer tokens or sensitive request data over that URL. Obtain and verify the HTTPS endpoint from the API owner before any integration.
- Do not hardcode credentials or tokens.
- Keep authentication server-side; never return bearer tokens to browser clients or language-model context.
- Use a least-privilege read-only identity for discovery, separate from any privileged service identity.
- Keep BurnAndTokenize disabled in the agent gateway until the API owner supplies written authorisation, full schemas, sandbox testing, transaction controls and reconciliation evidence.
- Never bypass age, identity, eligibility, jurisdiction or account controls. The official Miti-X terms and platform must determine customer eligibility.

## Safe initial agent tools

The first release should expose read-only capabilities only:

- `search_uwr_projects`: call the approved ProjectList API and return source-linked project information.
- `get_uwr_project`: retrieve an individual project record from a confirmed read endpoint, if available.
- `get_mitiw_tokenization_information`: return published explanatory information and official links; it must not initiate a tokenization.
- `check_tokenization_status`: expose only if UWR provides a separate documented read/status endpoint. Do not infer status from request submission.

Do not expose login, purchase, BurnAndTokenize, wallet signing, token transfer, swap or payment actions as agent tools in the read-only prototype.

## Required follow-up from the API owner

1. Sanitised ProjectList request and response examples.
2. Formal response schema and field definitions.
3. Confirmed HTTPS base URL and endpoint for every operation.
4. Purchase/order API and ownership confirmation method.
5. BurnAndTokenize response schema and error codes.
6. Read-only tokenization status endpoint and registry status semantics.
7. Polygon transaction reference/event confirmation method, if relevant.
8. Authentication expiry, refresh, scopes, rate limits and sandbox details.
9. Idempotency, duplicate-request and recovery rules.
10. Written approval for any future transaction integration.

## Terminology

Use **UWR** (Universal Water Registry), **UWR RoU**, **Miti-X** and **MitiW** in agent-facing documentation. The legacy backend hostname and the supplied API path strings must remain exact technical literals where required for connectivity. Do not label the programme “UCR” merely because the backend hostname or exported Postman collection uses that legacy string.
