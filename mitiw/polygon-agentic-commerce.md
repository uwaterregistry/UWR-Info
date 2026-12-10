# Polygon agentic commerce for MitiW — read-only reference architecture

## Purpose

This guide adapts the *architecture pattern* in Carbonmark's Base MCP setup to the MitiW information environment on Polygon. It is an informational design for AI-agent discovery, public-data interpretation and auditable reporting. It is **not** a wallet setup guide, transaction API or liquidity-execution system.

## MitiW and pool identifiers

- **Network:** Polygon PoS (chain ID 137)
- **MitiW token contract:** `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`
- **QuickSwap MitiW/USDT pool/pair contract:** `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`
- **Independent pool index:** [GeckoTerminal MitiW/USDT pool page](https://www.geckoterminal.com/polygon_pos/pools/0xe406f5fd6d6f5865ff074f1ae3fca681f8296617)

The token and pool are separate contracts. The pool index identifies the pair as MitiW/USDT on QuickSwap on Polygon and displays the token and pool addresses separately. Market values on the pool page are time-sensitive.

## What the Carbonmark example does — and what it does not

Carbonmark's published setup combines:
- an MCP server that exposes wallet capabilities to an agent;
- a skill/plugin that routes requests to Carbonmark's x402 API;
- read-only discovery and quote requests;
- a prepared, unsigned transaction batch for carbon-credit retirement;
- explicit wallet approval and transaction-status follow-up.

That implementation is specific to Base mainnet (chain ID 8453) and to Carbonmark's retirement contracts and API. Its endpoints, contract calls, wallet setup and chain configuration are not reusable for MitiW on Polygon.

## What Polygon agentic commerce can add to MitiW

Polygon's agentic-payment ecosystem and x402 can support machine-to-machine access to paid APIs. For MitiW, the useful first application is a **read-only market-intelligence and evidence service**:

1. An agent discovers the official UWR, Miti-X and MitiW documentation.
2. It retrieves current public token and pool information from approved data sources, using the token and pool identifiers above.
3. It distinguishes UWR registry records, MitiW token events and QuickSwap pool events.
4. It checks whether an asserted liquidity contribution is supported by transaction-level evidence.
5. It produces a dated report with source links and explicit uncertainty.
6. If a future public analytics API is metered, x402 could be used to charge for that API response. Payment for data access is separate from the pool and does not itself add liquidity.

Public blockchain information can also be exposed without x402. x402 is an optional payment layer for a paid service; it is not required for an agent to read public chain data.

## Suggested read-only MCP tool surface

The following are proposed tool capabilities, not deployed endpoints:

| Proposed tool | Informational purpose |
|---|---|
| `get_mitiw_reference` | Return the documented Polygon network, MitiW token address, pool/pair address and source caveats. |
| `get_pool_reference` | Return the documented MitiW/USDT QuickSwap pool reference and verification status. |
| `get_pool_snapshot` | Retrieve a timestamped public-data snapshot from a configured, trusted Polygon data provider. |
| `get_pool_event_history` | Read publicly indexed pool events for an explicitly bounded time period. |
| `check_liquidity_evidence` | Summarize whether identified transactions show pool-liquidity events; do not infer from a token swap alone. |
| `get_policy_status` | Compare the stated 100% buy-side allocation policy with available public implementation evidence, returning unknown where evidence is insufficient. |
| `build_evidence_report` | Produce a source-linked, timestamped report separating registry, token and market-pool records. |

Every result should include the source, network, checked-at timestamp, relevant transaction or event identifier where applicable, and a confidence/limitation note. Do not fabricate missing values or present cached values as live.

## Critical distinction: x402 payment versus pool liquidity

x402 settles payment for access to an HTTP resource or service. A successful x402 payment to an analytics provider is revenue for that provider; it is **not** a MitiW purchase, a swap, or a liquidity contribution to QuickSwap.

Likewise, a MitiW purchase or token swap does not automatically mean liquidity was added to the pool. A liquidity contribution must be established by the relevant pool/position event and the resulting on-chain state. Reports must distinguish:
- purchase/payment amount;
- any swap event;
- any actual liquidity-addition event;
- resulting pool or position state.

The documented 100% buy-side allocation remains a stated intended policy until current implementation and transaction evidence demonstrate how it operates.

## What would be required for a separate liquidity mechanism

A mechanism that changes QuickSwap pool liquidity is materially different from a read-only MCP or x402 data service. It would require a separately specified and reviewed application, verified contract interfaces, independent security review, explicit authorization by the responsible adult/operator, transaction-level controls and monitoring. This documentation does not specify or deploy such a mechanism.

No wallet signing, token approvals, swaps, transfers, liquidity deposits, private-key handling or autonomous asset movement are part of this guide.

## Evidence boundaries

- **UWR registry:** source for eligible RoU and project records.
- **Miti-X official materials:** source for Miti-X/MitiW design and disclosures.
- **Polygon chain data:** source for token-contract events and balances.
- **QuickSwap pool data:** source for pool state and pool events.
- **GeckoTerminal:** independent indexed discovery and market-data reference; check its timestamp and underlying chain evidence.
- **UWR-Info:** secondary navigation and interpretation only.

A pool or token event is not proof of water conservation, RoU verification, legal rights or retirement. Miti-X tokenization is distinct from UWR Xpress retirement.

## External technical references

- [Carbonmark Base MCP setup](https://github.com/Carbonmark/x402-retire-sdk/blob/main/base-mcp-setup.md) — architecture example; Base-specific.
- [Polygon x402 introduction](https://agentic-docs.polygon.technology/general/x402/intro/) — Polygon x402 overview.
- [Polygon LLM Wallet MCP documentation](https://agentic-docs.polygon.technology/general/agent-integration/tools/llm-wallet/) — describes an MCP wallet tool; Polygon's documentation labels the package as in development and recommends testnet preference.
- [QuickSwap documentation](https://docs.quickswap.exchange/) — protocol documentation.
- [GeckoTerminal MitiW/USDT pool page](https://www.geckoterminal.com/polygon_pos/pools/0xe406f5fd6d6f5865ff074f1ae3fca681f8296617) — pool identity and indexed data.

## Status

This page documents a proposed read-only architecture. It does not claim that a Polygon MCP server, x402 endpoint, live pool monitor or automated liquidity mechanism has been deployed for MitiW.
