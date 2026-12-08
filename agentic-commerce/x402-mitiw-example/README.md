
# Reference Example: x402-Gated M2M Purchase Flow for MitiW

> **Disclaimer:** This is a non-normative technical reference for external developers exploring HTTP 402 (`x402`) machine-to-machine payment flows. In accordance with `UWR-Info` read-only policy, this repository does not host a live purchasing API or authorize AI agents to execute transactions on UWR systems.

## 1. M2M Sequence Flow
1. **Agent Request.** The autonomous buyer sends `POST /api/v1/mitiw/purchase` with its target wallet address and desired credit quantity.
2. **402 Challenge.** The server responds with `402 Payment Required` and a Base64-encoded `PAYMENT-REQUIRED` header detailing the price, network (e.g., Base), accepted asset (USDC), and treasury address.
3. **Authorization & Retry.** The agent signs an EIP-3009 / Permit2 payment authorization off-chain and immediately retries the `POST` request with the signed payload inside the `PAYMENT-SIGNATURE` header.
4. **Settlement & Fulfillment.** The middleware calls the x402 facilitator's `/verify` and `/settle` endpoints to collect USDC on-chain, then the handler transfers **MitiW** (`0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`) to the buyer's wallet and returns `200 OK`.

## 2. Setup
