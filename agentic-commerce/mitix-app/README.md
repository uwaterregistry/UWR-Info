# UWR Water Footprint & Project Explorer

A read-only discovery experience for estimating a user-entered water-use volume, calculating its illustrative RoU volume equivalent, and exploring the live UWR Xpress Project Listing.

## User journey

1. **Estimate water use:** enter a litre quantity and reporting period from an existing bill, meter, audit or report.
2. **Calculate the volume equivalent:** the UI divides litres by 1,000 because UWR defines 1 RoU as 1,000 litres (1 m³). It displays both the exact equivalent and a rounded-up planning quantity.
3. **Explore projects:** the app embeds and links to the official UWR Xpress Project Listing. The marketplace page remains the source of truth for current project details, displayed prices and available RoUs.
4. **Understand retirement:** the app explains UWR Xpress's account-free purchase-and-retire policy and links to the published terms.

## Important interpretation

- This is a simple volume conversion, **not** a complete water-footprint methodology, an independently verified footprint, or proof of offset/neutrality.
- A robust footprint assessment needs a defined organizational or household boundary, reporting period, water sources, withdrawal/consumption distinction, and an appropriate methodology.
- 1 RoU = 1,000 litres (1 m³) under the UWR model. Project outcomes, location, hydrology, verification and claim alignment still matter.
- The app does not collect payment details, place orders, purchase RoUs or initiate retirements.

## UWR Xpress live project source

- Official listing: https://uwrxpress.uwaterregistry.io/ProjectListing
- The public listing displays project names, descriptions, listed prices and available RoUs, and includes keyword, project-type and vintage filters.
- Listings and inventory can change. The app embeds the official page where browser framing is permitted and always provides a direct link.
- No stable public JSON/API schema has been established for this prototype. It does not present scraped or cached values as live inventory.

## Buyer-account policy and eligibility

UWR confirms that a purchaser does **not** need to create or maintain a separate UWR Registry buyer account to purchase and retire UWR RoUs directly through UWR Xpress. For this purchase-and-retire route, UWR Xpress processes retirement on the purchaser's behalf; the retirement is publicly recorded in the UWR Registry and the retirement certificate is emailed to the purchaser. This is distinct from choosing to hold purchased credits in a UWR buyer account.

The published [UWR Xpress Terms and Conditions](https://uwrxpress.uwaterregistry.io/TermsandConditions) state that buyers must be at least 18 years old and have legal capacity to enter the terms. The account-free route does not waive age, legal-capacity, payment-provider or other eligibility requirements.

## Run locally

Requires Node.js 20+.

```sh
npm start
```

## Current implementation

- `GET /` — water-use input, RoU volume conversion, embedded live marketplace listing and eligibility/retirement explanation.
- `GET /health` — health status.
- `GET /api/token` — static MitiW token reference.
- `GET /api/inventory/source` — official UWR Xpress source metadata.
- `GET /api/market/pool` — configured public market-data source, if supplied.
- `POST /mcp` — read-only agent tools described in `src/mcp.js`.

The earlier MitiW/QuickSwap market-reference endpoints remain informational only. Pair identity, pool identity, liquidity and live pricing must be independently verified before any market data is described as current.

## Deployment

The app is not deployed by this repository change. Hosting, domain configuration, environment setup, browser testing and production monitoring remain separate deployment tasks.
