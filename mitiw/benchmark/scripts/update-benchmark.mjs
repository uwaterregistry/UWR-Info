import fs from "node:fs/promises";

const latestPath = new URL("../latest.json", import.meta.url);
const historyPath = new URL("../history.json", import.meta.url);
const BOM_ALLOWED = ["bom.gov.au", "public.tableau.com"];
const FX_URL = "https://api.frankfurter.dev/v1/latest?base=AUD&symbols=USD";

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  if (rows.length < 2) throw new Error("CSV contains no data rows");
  const headers = rows.shift().map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  return rows.filter((r) => r.some((v) => v.trim() !== "")).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()])));
}
function pick(row, names) {
  for (const name of names) if (row[name] !== undefined && row[name] !== "") return row[name];
  return undefined;
}
function number(value) {
  if (value === undefined) return NaN;
  return Number(String(value).replace(/[,$\s]/g, ""));
}
function dateValue(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}
function extractLatestVwap(csv) {
  const rows = parseCsv(csv);
  const prepared = rows.map((row) => ({
    date: dateValue(pick(row, ["trade_date", "approval_date", "date", "observation_date", "period_end", "week_ending"])),
    vwap: number(pick(row, ["vwap_aud_per_ml", "volume_weighted_average_price_aud_per_ml", "volume_weighted_average_price", "vwap", "price_aud_per_ml", "price_per_ml"])),
    volume: number(pick(row, ["volume_ml", "trade_volume_ml", "volume_trade_ml", "volume_of_trade_ml", "trade_volume", "volume", "allocation_volume_ml"]))
  })).filter((r) => r.date && Number.isFinite(r.vwap) && r.vwap > 0);
  if (!prepared.length) throw new Error("CSV must contain a dated, positive allocation-trade VWAP or per-trade price and volume columns");
  const latestDate = prepared.map((r) => r.date).sort().at(-1);
  const sameDate = prepared.filter((r) => r.date === latestDate);
  const direct = sameDate.filter((r) => Number.isFinite(r.vwap) && (!Number.isFinite(r.volume) || r.volume <= 0));
  if (direct.length) return { date: latestDate, audPerMl: direct.at(-1).vwap, method: "source-provided allocation-trade VWAP" };
  const priced = sameDate.filter((r) => Number.isFinite(r.volume) && r.volume > 0);
  if (!priced.length) throw new Error("No positive-volume allocation trades on latest observation date");
  const totalVolume = priced.reduce((s, r) => s + r.volume, 0);
  const weighted = priced.reduce((s, r) => s + r.vwap * r.volume, 0) / totalVolume;
  return { date: latestDate, audPerMl: weighted, method: "recalculated VWAP from allocation-trade prices weighted by ML volume", tradeCount: priced.length, totalVolumeMl: totalVolume };
}
function floor4(value) { return Math.floor((value + Number.EPSILON) * 10000) / 10000; }
async function readJson(url, fallback) {
  try { return JSON.parse(await fs.readFile(url, "utf8")); } catch { return fallback; }
}
async function selfTest() {
  const fixture = "trade_date,price_aud_per_ml,volume_ml\n2026-12-08,100,10\n2026-12-09,200,10\n2026-12-09,300,30\n";
  const got = extractLatestVwap(fixture);
  if (got.date !== "2026-12-09" || Math.abs(got.audPerMl - 275) > 1e-9) throw new Error("VWAP fixture test failed");
  const direct = extractLatestVwap("date,vwap_aud_per_ml\n2026-12-09,292.46\n");
  if (direct.audPerMl !== 292.46) throw new Error("Direct VWAP fixture test failed");
  if (floor4(0.05789) !== 0.0578) throw new Error("Floor rounding test failed");
  console.log("Benchmark parser and calculation self-tests passed.");
}
async function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  const previous = await readJson(latestPath, {});
  const history = await readJson(historyPath, []);
  const now = new Date();
  let observation = previous.lastKnownObservation ?? null;
  let observationStatus = "carried_forward";
  let sourceUrl = process.env.BOM_ALLOCATION_CSV_URL || null;
  let fetchError = null;

  if (sourceUrl) {
    const parsed = new URL(sourceUrl);
    if (!BOM_ALLOWED.some((domain) => parsed.hostname === domain || parsed.hostname.endsWith("." + domain))) {
      throw new Error("BOM_ALLOCATION_CSV_URL must point to bom.gov.au or the Bureau of Meteorology's public.tableau.com publisher page/export");
    }
    try {
      const response = await fetch(sourceUrl, { headers: { accept: "text/csv,text/plain,*/*" }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error("BOM CSV returned HTTP " + response.status);
      const fresh = extractLatestVwap(await response.text());
      if (!observation || fresh.date > observation.observationDate) {
        observation = { observationDate: fresh.date, audPerMl: fresh.audPerMl, source: "Bureau of Meteorology allocation-trade data", method: fresh.method, ...(fresh.tradeCount ? { tradeCount: fresh.tradeCount, totalVolumeMl: fresh.totalVolumeMl } : {}) };
        observationStatus = "fresh";
      } else if (fresh.date === observation.observationDate) {
        observation = { ...observation, audPerMl: fresh.audPerMl, method: fresh.method, ...(fresh.tradeCount ? { tradeCount: fresh.tradeCount, totalVolumeMl: fresh.totalVolumeMl } : {}) };
        observationStatus = "refreshed_same_observation";
      }
    } catch (error) {
      fetchError = error instanceof Error ? error.message : String(error);
    }
  } else {
    fetchError = "BOM_ALLOCATION_CSV_URL is not configured; no official source was fetched.";
  }

  let fx = previous.fx ?? null;
  let fxStatus = "carried_forward";
  try {
    const response = await fetch(FX_URL, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("FX provider returned HTTP " + response.status);
    const payload = await response.json();
    const rate = Number(payload?.rates?.USD);
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("FX provider returned an invalid AUD/USD rate");
    fx = { base: "AUD", quote: "USD", rate, date: payload.date, provider: "Frankfurter API", sourceUrl: FX_URL };
    fxStatus = "fresh";
  } catch (error) {
    if (!fx) fetchError = [fetchError, "AUD/USD unavailable: " + (error instanceof Error ? error.message : String(error))].filter(Boolean).join(" ");
  }

  let calculation = null;
  let status = "awaiting_official_feed";
  if (observation && fx) {
    const australianUsdPerKl = observation.audPerMl * fx.rate / 1000;
    const indexUsdPerKl = 0.75 * australianUsdPerKl + 0.25 * 0.58;
    calculation = {
      australianUsdPerKl,
      indexUsdPerKl,
      referencePriceUsdPerKl: floor4(indexUsdPerKl * 0.2),
      formula: "(0.75 * Australian allocation-trade VWAP converted to USD/kL) + (0.25 * 0.58); reference = index * 0.2; floor to 4 decimals"
    };
    status = observationStatus === "fresh" ? "fresh" : observationStatus === "refreshed_same_observation" ? "refreshed_same_observation" : "carried_forward";
  }
  const record = {
    schemaVersion: 1,
    benchmark: "BOM Australian water allocation-trade VWAP",
    series: "allocation_trade_vwap",
    geography: "Australia",
    units: { australianPrice: "AUD/ML", convertedPrice: "USD/kL", globalComponent: "USD/kL", referencePrice: "USD/kL" },
    formula: { index: "(0.75 * latest Australian allocation-trade VWAP converted to USD/kL) + (0.25 * 0.58)", referencePrice: "index * 0.2", rounding: "floor to four decimal places" },
    constants: { australianWeight: 0.75, globalWeight: 0.25, globalComponentUsdPerKl: 0.58, referenceMultiplier: 0.2 },
    status,
    observationStatus,
    lastKnownObservation: observation,
    fx,
    fxStatus,
    calculation,
    checkedAt: now.toISOString(),
    checkedAtIndia: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "medium" }).format(now),
    sourceUrl: sourceUrl || previous.sourceUrl || "https://www.bom.gov.au/water/market/index.shtml",
    fxSourceUrl: FX_URL,
    fetchError,
    notes: [
      "Only Australian allocation-trade VWAP is used. Entitlement-trade VWAP is excluded.",
      "If no newer allocation-trade observation is available, the last known observation is carried forward and labelled.",
      "The AUD/USD rate is refreshed independently when available; otherwise the last known rate is retained.",
      "This is a formula-based reference index, not an executable market quote, water right valuation, or investment recommendation."
    ]
  };
  const changedObservation = JSON.stringify(observation) !== JSON.stringify(previous.lastKnownObservation ?? null);
  await fs.writeFile(latestPath, JSON.stringify(record, null, 2) + "\n");
  if (observation && (changedObservation || history.length === 0)) {
    history.push({ recordedAt: now.toISOString(), observationDate: observation.observationDate, audPerMl: observation.audPerMl, source: observation.source, status: observationStatus });
    await fs.writeFile(historyPath, JSON.stringify(history, null, 2) + "\n");
  } else if (!history.length) {
    await fs.writeFile(historyPath, "[]\n");
  }
  console.log(JSON.stringify({ status, observationStatus, observation, fxStatus, calculation, fetchError }, null, 2));
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
