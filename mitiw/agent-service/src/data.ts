import { Interface, id, JsonRpcProvider } from "ethers";
import { readFile } from "node:fs/promises";

export const NETWORK = "polygon_pos";
export const CHAIN_ID = 137;
export const TOKEN = "0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a";
export const POOL = "0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617";
export const POOL_URL = `https://www.geckoterminal.com/${NETWORK}/pools/${POOL.toLowerCase()}`;
const GECKO = "https://api.geckoterminal.com/api/v2";
const cache = new Map<string, { until: number; value: unknown }>();

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value as T;
  const value = await load();
  cache.set(key, { until: Date.now() + 60_000, value });
  return value;
}

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, {
    headers: { accept: "application/json;version=20230203", "user-agent": "UWR-MitiW-ReadOnly-Agent/1.0" },
    signal: AbortSignal.timeout(12_000)
  });
  if (!r.ok) throw new Error(`Upstream data provider returned HTTP ${r.status}`);
  return await r.json() as T;
}

export function getReference() {
  return {
    service: "UWR MitiW read-only agent service",
    network: "Polygon PoS",
    chainId: CHAIN_ID,
    token: { symbol: "MitiW", address: TOKEN },
    pool: { dex: "QuickSwap", pair: "MitiW/USDT", address: POOL, url: POOL_URL },
    sources: {
      UWR: "https://www.uwaterregistry.io/RouListing",
      MitiX: "https://www.miti-x.io/",
      whitePaper: "https://www.miti-x.io/white-paper",
      technicalAnalysis: "https://www.miti-x.io/Audit.pdf",
      poolMarketData: POOL_URL
    },
    policy: {
      statedBuySideAllocation: "Miti-X states that 100% of qualifying purchase proceeds are allocated to its buy-side liquidity mechanism.",
      verification: "This is a stated policy. Each actual pool contribution must be independently verified from on-chain liquidity events; swaps alone are not liquidity additions."
    },
    boundaries: [
      "This service is read-only and does not connect wallets, sign transactions, swap tokens, transfer assets, or add/remove liquidity.",
      "It provides neutral factual information, not a recommendation to buy or sell.",
      "Tokenization is distinct from UWR Xpress retirement.",
      "A pool event is not proof of water outcomes, RoU verification, legal rights, or redemption."
    ]
  };
}

export async function getBenchmark() {
  const fileUrl = new URL("../../benchmark/latest.json", import.meta.url);
  return cached("benchmark", async () => ({
    provider: "UWR-Info published benchmark record",
    sourceUrl: "https://github.com/uwaterregistry/UWR-Info/blob/main/mitiw/benchmark/latest.json",
    data: JSON.parse(await readFile(fileUrl, "utf8")) as any,
    caveat: "Only Australian allocation-trade VWAP is eligible. Check status, observation date and carry-forward flags before interpreting the reference index."
  }));
}

export async function getPoolSnapshot() {
  const url = `${GECKO}/networks/${NETWORK}/pools/${POOL}?include=base_token,quote_token,dex`;
  return cached("pool", async () => {
    const payload = await getJson<any>(url);
    return {
      provider: "GeckoTerminal public API v2",
      checkedAt: new Date().toISOString(),
      network: NETWORK,
      chainId: CHAIN_ID,
      poolAddress: POOL,
      data: payload?.data ?? null,
      included: payload?.included ?? [],
      sourceUrl: url,
      freshness: "GeckoTerminal documents approximately one-minute API caching.",
      caveat: "Indexed market data may lag chain confirmation; verify important events against Polygon chain data."
    };
  });
}

export async function getRecentTrades(limit = 10) {
  const n = Math.min(25, Math.max(1, Math.trunc(limit)));
  const url = `${GECKO}/networks/${NETWORK}/pools/${POOL}/trades`;
  const allTrades = await cached("trades", async () => {
    const payload = await getJson<any>(url);
    return Array.isArray(payload?.data) ? payload.data : [];
  });
  return {
    provider: "GeckoTerminal public API v2",
    checkedAt: new Date().toISOString(),
    poolAddress: POOL,
    trades: allTrades.slice(0, n),
    sourceUrl: url,
    caveat: "Trade records describe swaps. They do not prove that liquidity was added."
  };
}

const eventInterface = new Interface([
  "event Mint(address indexed sender,uint amount0,uint amount1)",
  "event Burn(address indexed sender,uint amount0,uint amount1,address indexed to)",
  "event Mint(address indexed sender,address indexed owner,int24 indexed tickLower,int24 tickUpper,uint128 amount,uint256 amount0,uint256 amount1)",
  "event Burn(address indexed owner,int24 indexed tickLower,int24 indexed tickUpper,uint128 amount,uint256 amount0,uint256 amount1)"
]);
const EVENT_TOPICS = [
  id("Mint(address,uint256,uint256)"),
  id("Burn(address,uint256,uint256,address)"),
  id("Mint(address,address,int24,int24,uint128,uint256,uint256)"),
  id("Burn(address,int24,int24,uint128,uint256,uint256)")
];

export async function getLiquidityEvents(fromBlock?: number, toBlock?: number) {
  const rpc = process.env.POLYGON_RPC_URL;
  if (!rpc) {
    return {
      status: "not_configured",
      checkedAt: new Date().toISOString(),
      poolAddress: POOL,
      message: "Set POLYGON_RPC_URL to an approved Polygon JSON-RPC endpoint to enable direct pool-event monitoring.",
      requiredConfiguration: "POLYGON_RPC_URL",
      note: "No event is inferred from swap data."
    };
  }
  const provider = new JsonRpcProvider(rpc, CHAIN_ID);
  const latest = await provider.getBlockNumber();
  const start = Math.max(0, fromBlock ?? latest - 25_000);
  const end = Math.min(latest, toBlock ?? latest);
  if (end < start || end - start > 25_000) throw new Error("Block range must be ordered and no wider than 25,000 blocks.");
  const logs = await provider.getLogs({
    address: POOL,
    fromBlock: start,
    toBlock: end,
    topics: [EVENT_TOPICS]
  });
  const events = logs.map((log) => {
    const parsed = eventInterface.parseLog({ topics: [...log.topics], data: log.data });
    return {
      event: parsed?.name ?? "Unknown",
      transactionHash: log.transactionHash,
      blockNumber: log.blockNumber,
      logIndex: log.index,
      topics: log.topics,
      data: log.data,
      explorerUrl: `https://polygonscan.com/tx/${log.transactionHash}`
    };
  });
  return {
    status: "ok",
    checkedAt: new Date().toISOString(),
    network: NETWORK,
    poolAddress: POOL,
    fromBlock: start,
    toBlock: end,
    eventCount: events.length,
    events,
    source: "Polygon JSON-RPC eth_getLogs",
    interpretation: "Mint/Burn-style pool events are candidate liquidity events. Confirm pool type, event semantics, transaction trace and resulting reserves/positions before attributing proceeds or validating the 100% policy."
  };
}

export async function buildEvidenceReport() {
  const [benchmark, pool, trades, liquidityEvents] = await Promise.all([
    getBenchmark(),
    getPoolSnapshot(),
    getRecentTrades(10),
    getLiquidityEvents(),
    getUnderOneUsdtIndicator(1)
  ]);
  return {
    reportType: "MitiW public market and liquidity evidence report",
    generatedAt: new Date().toISOString(),
    reference: getReference(),
    pool,
    trades,
    liquidityEvents,
    benchmark,
    conclusion: "The stated 100% buy-side allocation policy is not certified by this report. Verify each relevant purchase-to-liquidity flow using transaction-level evidence and the responsible contract/operator records."
  };
}


const LIQUIDITY_HIDE_THRESHOLD_USD = 100_000;
const MAX_SWAP_NOTIONAL_USD = 1;

/**
 * Read-only size/threshold indicator. DEX liquidity is aggregated from GeckoTerminal's
 * Polygon token-pools index. An optional operator-maintained CEX feed can add
 * centralized-venue liquidity using MITIW_CEX_LIQUIDITY_URL.
 */
export async function getUnderOneUsdtIndicator(notionalUsd = 1) {
  const requested = Number(notionalUsd);
  if (!Number.isFinite(requested) || requested < 0) {
    throw new Error("notionalUsd must be a finite non-negative number.");
  }

  const dexUrl = `${GECKO}/networks/${NETWORK}/tokens/${TOKEN}/pools?page=1`;
  const dex = await cached("aggregate-dex-liquidity", async () => {
    const payload = await getJson<any>(dexUrl);
    const pools = Array.isArray(payload?.data) ? payload.data : [];
    const entries = pools.map((item: any) => ({
      poolAddress: item?.attributes?.address ?? item?.id ?? null,
      dex: item?.relationships?.dex?.data?.id ?? null,
      liquidityUsd: Number(item?.attributes?.reserve_in_usd ?? 0)
    })).filter((item: any) => Number.isFinite(item.liquidityUsd) && item.liquidityUsd >= 0);
    return {
      pools: entries,
      totalLiquidityUsd: entries.reduce((sum: number, item: any) => sum + item.liquidityUsd, 0),
      sourceUrl: dexUrl,
      provider: "GeckoTerminal public API v2",
      checkedAt: new Date().toISOString()
    };
  });

  let cex: { configured: boolean; venues: any[]; totalLiquidityUsd: number; source: string | null } = {
    configured: false, venues: [], totalLiquidityUsd: 0, source: null
  };
  const cexUrl = process.env.MITIW_CEX_LIQUIDITY_URL;
  if (cexUrl) {
    const feed = await cached("cex-liquidity", async () => getJson<any>(cexUrl));
    const venues = Array.isArray(feed?.venues) ? feed.venues : [];
    const normalized = venues.map((v: any) => ({
      venue: String(v?.venue ?? "unspecified"),
      liquidityUsd: Number(v?.liquidityUsd),
      checkedAt: v?.checkedAt ?? null,
      sourceUrl: v?.sourceUrl ?? null
    })).filter((v: any) => Number.isFinite(v.liquidityUsd) && v.liquidityUsd >= 0 && v.sourceUrl);
    cex = {
      configured: true,
      venues: normalized,
      totalLiquidityUsd: normalized.reduce((sum: number, v: any) => sum + v.liquidityUsd, 0),
      source: "Operator-configured CEX liquidity feed"
    };
  }

  const aggregateKnownLiquidityUsd = dex.totalLiquidityUsd + cex.totalLiquidityUsd;
  const thresholdReached = aggregateKnownLiquidityUsd >= LIQUIDITY_HIDE_THRESHOLD_USD;
  const withinSizeCap = requested <= MAX_SWAP_NOTIONAL_USD;
  return {
    indicator: {
      name: "under-1-USDT transaction size check",
      visible: !thresholdReached,
      status: thresholdReached ? "hidden_threshold_reached" : (cex.configured ? "active" : "active_provisional_coverage"),
      thresholdUsd: LIQUIDITY_HIDE_THRESHOLD_USD,
      maxNotionalUsd: MAX_SWAP_NOTIONAL_USD,
      requestedNotionalUsd: requested,
      withinSizeCap,
      estimate: withinSizeCap
        ? "The hypothetical notional is at or below the configured 1-USDT size cap."
        : "The hypothetical notional exceeds the configured 1-USDT size cap.",
      authorization: "This is an informational size check only; it does not approve, sign, route, or execute a transaction.",
      slippage: "Not estimated. A notional cap does not establish price impact, slippage, available executable depth, or transaction success."
    },
    aggregateLiquidity: {
      knownLiquidityUsd: aggregateKnownLiquidityUsd,
      thresholdReached,
      dex,
      cex,
      coverage: cex.configured
        ? "DEX pools indexed by GeckoTerminal plus the operator-configured CEX feed. Confirm venue coverage and feed methodology."
        : "DEX-only partial coverage. No CEX feed is configured, so aggregate cross-venue liquidity is not fully established."
    },
    checkedAt: new Date().toISOString()
  };
}
