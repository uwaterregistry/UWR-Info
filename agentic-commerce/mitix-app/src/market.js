export const MITIW_TOKEN = "0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a";
export const SUPPLIED_POOL_REFERENCE = "0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617";

export function tokenReference() {
  return {
    name: "MitiW",
    network: "Polygon",
    contractAddress: MITIW_TOKEN,
    tokenAddressVerifiedByThisApp: false,
    suppliedPoolReference: SUPPLIED_POOL_REFERENCE,
    poolReferenceVerifiedByThisApp: false,
    officialSources: {
      registry: "https://www.uwaterregistry.io/",
      product: "https://www.miti-x.io/",
      exchange: "https://quickswap.exchange/"
    },
    mode: "read-only"
  };
}

export async function poolMarketData() {
  const endpoint = process.env.QUICKSWAP_POOL_DATA_URL;
  if (!endpoint) {
    return {
      available: false,
      reason: "No trusted read-only pool-data endpoint is configured.",
      suppliedPoolReference: SUPPLIED_POOL_REFERENCE,
      mode: "read-only"
    };
  }
  const response = await fetch(endpoint, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Market-data provider returned HTTP ${response.status}`);
  const data = await response.json();
  return {
    available: true,
    providerData: data,
    source: endpoint,
    fetchedAt: new Date().toISOString(),
    mode: "read-only"
  };
}
