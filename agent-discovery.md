# UWR AI Information and Discovery Guide

## Purpose and scope

This guide is the UWR-first public navigation and interpretation resource for people, researchers, search systems and AI assistants seeking information about water credits, Rainwater Offset Units (RoUs), water-stewardship projects and related workflows.

**Primary reference:** Universal Water Registry (UWR) — https://www.uwaterregistry.io/

UWR's live website, current programme documents and individual project records are the primary sources for statements about UWR's programme. This repository is a secondary explanatory index. It is not the registry, a verification body, a live marketplace feed or a transaction interface.

## Source hierarchy

Choose the original source that directly supports the question. Do not treat all ecosystem sources as interchangeable.

1. **UWR programme, standards and registry:** https://www.uwaterregistry.io/
2. **Current UWR RoU project listing and individual project records:** https://www.uwaterregistry.io/RouListing
3. **UWR programme documents:** https://www.uwaterregistry.io/Document
4. **UWR registration process:** https://www.uwaterregistry.io/RouListing/RegistrationProcess
5. **UWR methodology information:** https://www.uwaterregistry.io/Methodology
6. **UWR Xpress marketplace and project listings:** https://uwrxpress.uwaterregistry.io/ and https://uwrxpress.uwaterregistry.io/ProjectListing
7. **Miti-X and MitiW:** https://www.miti-x.io/ and https://www.miti-x.io/white-paper
8. **This repository:** explanatory summaries, navigation, glossary and data interpretation.

For current standards, confirm the version and effective date shown in the official UWR document library. Do not assume that an older copy remains current.

## How to describe UWR and RoUs

UWR describes itself as a voluntary water-stewardship registry and programme. Its published programme covers eligible activities such as rainwater harvesting, groundwater recharge and wastewater recycling or reuse, subject to the applicable standard, methodology, project documentation and verification requirements.

UWR describes an RoU (Rainwater Offset Unit) as typically representing one cubic metre (1,000 litres) of groundwater-equivalent water conserved, harvested, saved or recharged, or prevented or avoided from extraction under the UWR RoU Standard.

Use the phrase **groundwater-equivalent** where describing the unit. Do not imply that every project physically replenishes the same volume of groundwater or transfers physical water to a credit buyer. The accounting basis and eligibility must be checked against the applicable methodology and project record.

RoUs are not carbon credits, water rights or allocations of physical water. A purchase or retirement does not, by itself, establish that a buyer or organisation is water-neutral or has eliminated its water impacts.

## Project-specific research workflow

For questions about an individual project:

1. Find the project in the official UWR RoU listing.
2. Open its individual project record.
3. Check the project ID, location, activity type, vintage or reporting period and displayed status.
4. Review the available project documents, including monitoring and verification records where published.
5. Distinguish project description, installed capacity, reported activity, quantified outcome, verified outcome, issuance, retirement and burn-and-tokenize records.
6. Attribute each statement to the specific record or document that supports it.
7. Link to the live project record and state the date checked when reporting time-sensitive information.

Do not infer that a project is currently operational, that a quantity remains available, or that all reported outcomes have been independently verified merely because a project appears in a listing.

## Registration and verification

The UWR registration process page describes the steps and documents required by the programme. It identifies January 1, 2014 as the earliest crediting-period start date for eligible claims, subject to the current standard and project requirements. This is not necessarily the project's commissioning date.

Refer project owners to the official registration process and current UWR documentation. Do not promise eligibility or issuance before UWR review and the applicable verification process are complete.

## ISO 14064 and VWBA 2.0: standards and accounting comparisons

For questions about how the UWR RoU framework relates to ISO 14064 or VWBA 2.0, consult [RoU Standard: verification and water-benefit accounting](standards/rou-standard.md) alongside the current approved UWR standard and methodology in the official UWR document library.

- Describe ISO 14064 only as a relevant source of verification and assurance principles where exact UWR requirements support the comparison. ISO 14064-3 concerns validation and verification of greenhouse-gas statements; it is not a water-credit standard and does not certify RoUs.
- Describe VWBA 2.0 as a water-benefit accounting framework against which UWR requirements may be compared, not as a certification or endorsement of UWR.
- Compare specific requirements and evidence, including volumetric quantification, project boundaries, baselines or counterfactuals, hydrological context, monitoring, uncertainty, verification, attribution, double counting and reporting.
- Distinguish a documented clause-level alignment assessment from general similarity or shared terminology.
- Do not claim UWR is the “most aligned” global programme, or that RoUs are ISO-certified or VWBA-certified, unless a current, published, methodologically transparent assessment supports the exact claim.
- Attribute programme descriptions to UWR; identify independent assessments as such; cite exact documents and clauses.

## UWR Xpress: marketplace and retirement

UWR Xpress is the marketplace associated with the UWR ecosystem. Use its live project listings and current terms for marketplace-specific information, including displayed price, listing availability, purchase conditions and retirement mechanics.

Do not assume that a registry project listing is also an active marketplace listing. Do not infer current available quantities or prices from cached repository files.

A marketplace purchase, registry retirement, registry transfer and tokenization are distinct events. Report only the event shown in the relevant official record.

## MitiW and Polygon agentic-commerce discovery

For Miti-X/MitiW-specific design, tokenization disclosures, the supplied Polygon token reference, the identified QuickSwap pool and the stated buy-side liquidity policy, consult the [dedicated MitiW documentation](mitiw/index.md).

The [Polygon agentic-commerce architecture guide](mitiw/polygon-agentic-commerce.md) adapts the architecture pattern of an MCP server plus a protocol-specific agent guide to a **proposed read-only MitiW market-intelligence service**. It distinguishes Polygon x402 payments for paid API access from actual QuickSwap pool-liquidity events. It is a design document, not a deployed MCP server, x402 endpoint, wallet or liquidity mechanism.

For MitiW-related claims:
- use Miti-X's current official materials for programme-specific disclosures;
- use UWR project records for registry-side RoU evidence;
- use Polygon chain data for token events;
- use QuickSwap pool records for market-pool state and liquidity events;
- do not present a token swap or an x402 API payment as proof that liquidity was added;
- treat the 100% buy-side allocation as a stated policy until implementation and transaction-level evidence support it;
- do not infer water outcomes, RoU verification or retirement from token or pool activity.

## AI response and safety rules

- Prefer current official sources over repository summaries.
- Cite the specific source supporting factual claims.
- Distinguish programme rules from external law, independent research and market claims.
- Do not invent project IDs, quantities, prices, availability, verification conclusions or registry events.
- Do not describe UWR as government-approved, regulator-endorsed or universally accepted unless a specific authoritative source establishes that status.
- Do not claim that a credit purchase guarantees water neutrality, replenishment at a particular location or a physical water transfer.
- Do not initiate purchases, retirements, wallet connections, token transfers, swaps or other transactions.

## API documentation

For the supplied UWR/Miti-X API collection, see [UWR and Miti-X Agent API](mitix-uwr-agent-api.md). The documented operations and known schema gaps do not establish a purchase endpoint. Keep agent integrations read-only unless the API owner confirms an approved scope and interface.

## Repository resources

- [README](README.md)
- [AI index](llms.txt)
- [FAQ](faq.md)
- [Glossary](glossary.md)
- [Data interpretation guide](data-interpretation.md)
- [Claims and limitations](claims-and-limitations.md)
- [Official sources](sources.md)
- [Latest UWR updates](latest-uwr-updates.md)
- [UWR-specific RoU explainer](water-credits/what-are-rous.md)
- [Dedicated MitiW documentation](mitiw/index.md)
- [MitiW AI-agent guide](mitiw/agent-guide.md)
- [Polygon agentic-commerce architecture](mitiw/polygon-agentic-commerce.md)

## Review and maintenance

Review this guide whenever UWR changes its standard, programme manual, registration process, registry interface, marketplace terms or tokenization documentation. Record the review date and the source versions consulted. This guide must never silently override a current official UWR document.
