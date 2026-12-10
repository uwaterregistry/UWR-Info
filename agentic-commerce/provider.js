// Data provider: fetches live project records from the UWR ProjectList API.
// Credentials stay server-side. Nothing here is ever returned to an agent.
//
// IMPORTANT: the ProjectList request/response schema has NOT been published
// (see UWR-Info/mitix-uwr-agent-api.md). The field names below are candidate
// guesses. Run `npm run probe` against the live API, then pin the real names
// with UWR_FIELD_MAP. Until validated, treat output as unverified.

import { readFile } from "node:fs/promises";

const BASE = process.env.UWR_API_BASE ?? "https://ucarbonregistry.weblivelink.com";
const LIST_PATH = process.env.UWR_PROJECTLIST_PATH ?? "/api/services/app/ROU/ProjectList";
const AUTH_PATH = "/api/Account/Authenticate";

const CANDIDATES = {
  id: ["projectId", "ProjectId", "projectid", "id", "Id"],
  name: ["projectName", "ProjectName", "name", "Name", "title"],
  type: ["projectType", "ProjectType", "activity", "category"],
  location: ["location", "Location"],
  vintage: ["vintage", "Vintage", "year"],
  available: ["availableRoUs", "availableQuantity", "available", "balance", "quantity", "Quantity"],
  price: ["price", "Price", "unitPrice", "pricePerRoU", "rate"],
  currency: ["currency", "Currency"],
};
const GEO_PARTS = ["city", "district", "state", "country"];

const fieldMap = (() => {
  try { return JSON.parse(process.env.UWR_FIELD_MAP ?? "{}"); } catch { return {}; }
})();

function pick(rec, field) {
  const keys = fieldMap[field] ? [fieldMap[field]] : CANDIDATES[field];
  for (const k of keys) if (rec[k] !== undefined && rec[k] !== null && rec[k] !== "") return rec[k];
  return undefined;
}
const num = v => (v === undefined || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v));

export function normalise(rec) {
  let location = pick(rec, "location");
  if (location === undefined) {
    const parts = GEO_PARTS.map(k => rec[k] ?? rec[k[0].toUpperCase() + k.slice(1)]).filter(Boolean);
    if (parts.length) location = parts.join(", ");
  }
  const out = {
    projectId: String(pick(rec, "id") ?? ""),
    name: pick(rec, "name"),
    projectType: pick(rec, "type"),
    location,
    vintage: pick(rec, "vintage") !== undefined ? String(pick(rec, "vintage")) : undefined,
    availableRoUs: num(pick(rec, "available")),
    unitPrice: num(pick(rec, "price")),
    currency: pick(rec, "currency"),
  };
  if (process.env.UWR_INCLUDE_RAW === "1") out.raw = rec;
  return out;
}

function findArray(payload) {
  if (Array.isArray(payload)) return payload;
  for (const path of [["result", "items"], ["result", "data"], ["result"], ["items"], ["data"]]) {
    let cur = payload;
    for (const p of path) cur = cur?.[p];
    if (Array.isArray(cur)) return cur;
  }
  return null;
}

let token = process.env.UWR_API_TOKEN || null;
let tokenFromLogin = false;

async function login() {
  const { UWR_API_USER, UWR_API_PASSWORD, UWR_API_TENANCY } = process.env;
  if (!UWR_API_USER || !UWR_API_PASSWORD) throw new Error("No UWR_API_TOKEN or UWR_API_USER/UWR_API_PASSWORD configured.");
  const res = await fetch(BASE + AUTH_PATH, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ UsernameOrEmailAddress: UWR_API_USER, Password: UWR_API_PASSWORD, TenancyName: UWR_API_TENANCY ?? "" }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`UWR authentication failed (HTTP ${res.status}).`);
  const body = await res.json();
  // Assumes an ASP.NET Boilerplate-style envelope; verify against the live API.
  const t = body?.result?.accessToken ?? body?.accessToken ?? body?.token;
  if (!t) throw new Error("UWR authentication response did not contain a recognisable token field.");
  token = t; tokenFromLogin = true;
}

export function isConfigured() {
  return Boolean(process.env.UWR_FIXTURE_FILE || token || (process.env.UWR_API_USER && process.env.UWR_API_PASSWORD));
}

let cache = { at: 0, rows: null };
const TTL_MS = Number(process.env.UWR_CACHE_SECONDS ?? 60) * 1000;

export async function loadProjects() {
  if (cache.rows && Date.now() - cache.at < TTL_MS) return cache;

  let payload, source;
  if (process.env.UWR_FIXTURE_FILE) {
    payload = JSON.parse(await readFile(process.env.UWR_FIXTURE_FILE, "utf8"));
    source = "fixture (TEST DATA, not UWR)";
  } else {
    if (!token) await login();
    const call = () => fetch(BASE + LIST_PATH, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: process.env.UWR_PROJECTLIST_BODY ?? "{}",
      signal: AbortSignal.timeout(20000),
    });
    let res = await call();
    if (res.status === 401 && tokenFromLogin) { await login(); res = await call(); }
    if (!res.ok) throw new Error(`UWR ProjectList request failed (HTTP ${res.status}).`);
    payload = await res.json();
    source = "UWR ProjectList API";
  }
  const rows = findArray(payload);
  if (!rows) throw new Error("ProjectList response contained no recognisable project array. Run `npm run probe` and set UWR_FIELD_MAP / adjust the provider.");
  cache = { at: Date.now(), rows: rows.map(normalise), source, retrievedAt: new Date().toISOString() };
  return cache;
}

// Keys-only structural summary of the live response, for schema validation. Values are never printed.
export async function probe() {
  if (!token) await login();
  const res = await fetch(BASE + LIST_PATH, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: process.env.UWR_PROJECTLIST_BODY ?? "{}",
    signal: AbortSignal.timeout(20000),
  });
  const payload = await res.json().catch(() => null);
  const rows = findArray(payload);
  return {
    httpStatus: res.status,
    topLevelKeys: payload && typeof payload === "object" ? Object.keys(payload) : null,
    rowCount: rows?.length ?? null,
    firstRowKeys: rows?.[0] ? Object.keys(rows[0]) : null,
  };
}
