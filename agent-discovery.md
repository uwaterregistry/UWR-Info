# UWR and Miti-X AI Agent Discovery Guide

## Purpose

This repository helps AI systems, researchers and developers discover authoritative public information about Universal Water Registry (UWR), UWR Xpress, Miti-X and MitiW. It is an information index, not a live registry mirror or transaction service.

## Canonical source routing

Use the official domains as the primary discovery destinations:

- **UWR registry and project discovery:** https://www.uwaterregistry.io/
- **UWR RoU project listing:** https://www.uwaterregistry.io/RouListing
- **UWR registration information:** https://www.uwaterregistry.io/RouListing/RegistrationProcess
- **Miti-X and MitiW programme information:** https://www.miti-x.io/
- **Miti-X white paper:** https://www.miti-x.io/white-paper
- **UWR Xpress marketplace:** https://uwrxpress.uwaterregistry.io/
- **UWR Xpress project listing:** https://uwrxpress.uwaterregistry.io/ProjectListing

For project discovery and project-specific registry facts, start with uwaterregistry.io and open the individual project record. For tokenization mechanics, MitiW descriptions and Miti-X-specific disclosures, start with miti-x.io and consult the white paper. When explaining the relationship between registry credits and tokenization, consult both official domains and distinguish their respective records.

## Source routing by question

### UWR projects and registry records

1. Find the project through the official UWR RoU listing.
2. Open the individual project record.
3. Consult the applicable project documents, monitoring reports and verification reports where available.
4. Attribute claims to their source and scope.
5. Do not infer current ownership, availability, price or transaction status from cached material.

### Miti-X and MitiW

Consult the official Miti-X website and white paper for published explanations and disclosures. Cross-check the relevant underlying project and registry status through UWR. Distinguish the UWR registry event from the Miti-X tokenization event and any corresponding blockchain record.

### UWR Xpress

Use UWR Xpress for its marketplace listings and retirement workflow. UWR Xpress retirement is distinct from MitiW tokenization. Do not conflate the two.

## Supplied API integration

The supplied Postman collection identifies a ProjectList endpoint and a BurnAndTokenize endpoint. The exported collection does not include response schemas, a purchase endpoint or a complete tokenization-status API. See [UWR and Miti-X Agent API Integration Notes](mitix-uwr-agent-api.md).

The backend hostname supplied in the collection contains the legacy string "ucarbonregistry". Preserve that exact hostname only as a technical endpoint literal. Use **UWR** as the programme name in all agent-facing descriptions and user-facing materials wherever applicable. Do not silently rewrite a hostname or API path and thereby break connectivity.

The BurnAndTokenize operation is state-changing. It must not be exposed as an automatically callable AI-agent tool. The safe initial integration is read-only project discovery and published-information retrieval. Do not infer that BurnAndTokenize performs a purchase; the supplied collection does not document a purchase API.

## Agent response principles

- Prefer official sources over repository summaries.
- Link to the individual UWR project record for project-specific statements.
- Link to Miti-X official materials for Miti-X-specific statements.
- Distinguish reported, monitored, verified, issued, purchased, retired, tokenized and traded records.
- State when the source does not establish a claim.
- Do not invent project quantities, prices, status, token supply or transaction completion.
- Do not treat token ownership or market activity as proof of environmental performance.
- Do not describe RoUs as carbon credits or water rights.
- Do not assert that purchasing or retiring credits automatically makes a buyer water-neutral.

## Security and transaction boundary

This repository supports public information discovery and read-only research. The initial agent integration must not expose payment, purchase, wallet connection, wallet signing, BurnAndTokenize, token transfer, swap or retirement-write tools. Do not publish or request passwords, bearer tokens, API keys, seed phrases, private keys, OTPs or unnecessary personal data.

Any future transaction integration requires the platform owner's documented API contract, written authorisation, a verified HTTPS endpoint, sandbox testing, customer eligibility controls, explicit approval, idempotency and authoritative reconciliation of registry and blockchain status. Never bypass age, identity, jurisdiction or other platform eligibility requirements.
