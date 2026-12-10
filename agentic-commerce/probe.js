// Prints the STRUCTURE (keys only, no values) of the live ProjectList response so
// you can confirm field names and set UWR_FIELD_MAP. Run: npm run probe
import { probe } from "./provider.js";
try { console.log(JSON.stringify(await probe(), null, 2)); }
catch (e) { console.error("Probe failed:", e.message); process.exit(1); }
