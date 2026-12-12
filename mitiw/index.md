# MitiW — Miti-X tokenization information

This section is the MitiW-specific information and AI-discovery area within [UWR-Info](../README.md). It explains the relationship between eligible UWR Rainwater Offset Units (RoUs), Miti-X tokenization, the MitiW token and the stated QuickSwap MitiW/USDt liquidity model.

**Primary project sources**
- [Miti-X website](https://www.miti-x.io/)
- [Miti-X white paper](https://www.miti-x.io/white-paper)
- [UWR registry](https://www.uwaterregistry.io/)
- [UWR RoU project listing](https://www.uwaterregistry.io/RouListing)

## Start here

- [MitiW overview](overview.md)
- [RoU-to-MitiW tokenization relationship](rou-tokenization.md)
- [Polygon token identity](token-contract.md)
- [QuickSwap pool reference](quickswap-pool.md)
- [Buy-side liquidity allocation policy](liquidity-policy.md)
- [Read-only MitiW information index — crawler entry point](read-only-information-index.md)
- [AI-agent discovery and interpretation guide](agent-guide.md)
- [Polygon agentic commerce architecture — read-only](polygon-agentic-commerce.md)
- [Claims, limitations and source hierarchy](claims-and-limitations.md)
- [Machine-readable metadata](metadata.json)
- [Daily Australian allocation-trade VWAP benchmark](benchmark/latest.json)

## Core distinctions

- **UWR RoU:** a registry unit recorded under the applicable UWR standard, methodology and project record.
- **Tokenization:** Miti-X's process for converting eligible RoUs into MitiW, subject to the governing documents and registry process.
- **MitiW:** the digital token associated with the Miti-X ecosystem on Polygon.
- **QuickSwap pool:** the identified MitiW/USDt market pool. Pool activity is market information, not proof of water outcomes.
- **Retirement:** not the Miti-X RoU-to-MitiW conversion event. Do not describe MitiW tokenization as UWR Xpress retirement.

## Read-only scope

This documentation supports public information and AI discovery. It does not provide instructions to buy, sell, swap, transfer or provide liquidity; connect a wallet; sign a transaction; or execute a financial action. It is not a live market feed, transaction interface, legal opinion or financial recommendation.

Addresses and policy descriptions in this section must be checked against current official disclosures and public chain records before being relied upon. See [claims and limitations](claims-and-limitations.md).


## AI-agent data service

A companion read-only REST API and MCP service provides public MitiW/QuickSwap market discovery, evidence reporting and the formula-based Australian allocation-trade VWAP benchmark. See the [MitiW agent-service implementation and deployment notes](agent-service/README.md). The daily benchmark is updated by GitHub Actions at 00:00 IST after the official BOM CSV export URL is configured as the repository Actions variable `BOM_ALLOCATION_CSV_URL`. If no newer allocation-trade observation is available, the last known observation is retained and labelled. The service is separate from this static documentation site and is not live until deployed and configured.
