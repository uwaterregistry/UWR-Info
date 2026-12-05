export const MITIW_TOKEN = "0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a";
export const POLYGON_USDT_TOKEN = "0xc2132D05D31c914a87C6611C10748AEb04B58e8F";
export const POLYGON_CHAIN_ID = 137;
export const QUICKSWAP_PAIR_URL = "https://dapp.quickswap.exchange/swap?type=best&from=0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a&to=0xc2132D05D31c914a87C6611C10748AEb04B58e8F&chainId=137";
export const SUPPLIED_POOL_REFERENCE = "0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617";

export function tokenReference() {
  return {
    name: "MitiW",
    network: "Polygon",
    chainId: POLYGON_CHAIN_ID,
    contractAddress: MITIW_TOKEN,
    tokenAddressVerifiedByThisApp: false,
    officialSources: {
      registry: "https://www.uwaterregistry.io/",
      product: "https://www.miti-x.io/",
      exchange: "https://quickswap.exchange/"
    },
    mode: "read-only"
  };
}

export function pairReference() {
  return {
    pair: "MitiW / USDT",
    network: "Polygon",
    chainId: POLYGON_CHAIN_ID,
    baseToken: { symbol: "MitiW", contractAddress: MITIW_TOKEN },
    quoteToken: { symbol: "USDT", contractAddress: POLYGON_USDT_TOKEN },
    quickSwapRouteUrl: QUICKSWAP_PAIR_URL,
    routePreset: "MitiW to USDT",
    routeType: "best",
    suppliedPoolReference: SUPPLIED_POOL_REFERENCE,
    pairAndPoolVerifiedByThisApp: false,
    liquidityVerifiedByThisApp: false,
    livePriceAvailable: false,
    notes: [
      "The URL is a QuickSwap interface route preset, not proof of an active pool or executable quote.",
      "Verify both token contracts, pool composition, liquidity, and quote freshness using independent Polygon data before relying on market figures."
    ],
    mode: "read-only"
  };
}

export async function poolMarketData() {
  const endpoint = process.env.QUICKSWAP_POOL_DATA_URL;
  if (!endpoint) {
    return {
      available: false,
      reason: "No trusted read-only pool-data endpoint is configured.",
      pair: pairReference(),
      mode: "read-only"
    };
  }
  const response = await fetch(endpoint, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Market-data provider returned HTTP ${response.status}`);
  const data = await response.json();
  return {
    available: true,
    pair: pairReference(),
    providerData: data,
    source: endpoint,
    fetchedAt: new Date().toISOString(),
    mode: "read-only"
  };
}

export const UWR_XPRESS_LISTING_URL = "https://uwrxpress.uwaterregistry.io/ProjectListing";

export function inventorySourceReference() {
  return {
    source: "UWR Xpress Project Listing",
    url: UWR_XPRESS_LISTING_URL,
    role: "public live inventory discovery page",
    inventoryAuthority: "UWR Xpress",
    displayedFields: ["project name", "project description", "listed price", "available RoUs"],
    filtersObserved: ["project keyword", "project type", "vintage"],
    structuredFeedEndpoint: null,
    machineReadableFeedConfigured: false,
    lastPageInspection: "2026-12-05",
    limitations: [
      "The public page is the live source of truth; values can change.",
      "The page inspection confirms visible listing fields, not a stable public JSON/API feed.",
      "Do not treat a cached page snapshot as current inventory.",
      "No checkout, payment, credit retirement, or purchase action is exposed by this app."
    ],
    mode: "read-only"
  };
}
