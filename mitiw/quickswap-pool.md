# MitiW/USDT QuickSwap pool reference

## Identified Polygon market pool

The MitiW/USDT pair is indexed as a QuickSwap pool on Polygon by GeckoTerminal. The pool page identifies both the MitiW token and the pool address.

- **Network:** Polygon PoS (chain ID 137)
- **Pair:** MitiW / USDT (also written USDt)
- **MitiW token contract:** `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`
- **QuickSwap pool / pair contract:** `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`
- **Independent pool reference:** [GeckoTerminal — MitiW/USDT on Polygon](https://www.geckoterminal.com/polygon_pos/pools/0xe406f5fd6d6f5865ff074f1ae3fca681f8296617)
- **QuickSwap analytics:** [QuickSwap analytics](https://info.quickswap.exchange/markets)

**Identification basis:** GeckoTerminal's indexed pool page labels the pair MitiW/USDT and displays the shortened pool address `0xe40...6617` and MitiW token address `0xf51...4b3a`. Its pool details separately list the MitiW and USDT reserve balances. See the linked pool page for current data. This supports identifying the address above as the pool/pair contract associated with the indexed QuickSwap market; it is not the MitiW token contract.

## Do not confuse these addresses

| Identifier | Address | Meaning |
|---|---|---|
| MitiW token | `0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a` | Polygon token contract |
| MitiW/USDT pool | `0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617` | QuickSwap pool/pair contract |

## Market data and evidence boundaries

Pool pages may show price, reserves, liquidity estimates, volume, transaction counts and holder counts. These are time-sensitive third-party indexed values, not permanent project facts. Always open the linked pool page and record the timestamp when using current figures. If a field is missing, stale or marked N/A, report it as unavailable rather than estimating it.

A pool listing does not establish:
- that the 100% buy-side allocation policy is implemented;
- that a particular purchase added liquidity;
- that the pool is audited or safe to use;
- legal rights, token ownership or redemption rights;
- UWR RoU issuance, verification, water outcomes or retirement.

## Keep the records separate

1. UWR registry records describe RoUs and relevant registry-side events.
2. MitiW contract records describe token-level activity on Polygon.
3. QuickSwap pool records describe activity and state of this market pool.

A token transfer or swap is not automatically a liquidity addition. Evidence of a liquidity contribution must come from the relevant pool event and resulting on-chain state.

## Sources

- [Miti-X](https://www.miti-x.io/)
- [Miti-X white paper](https://www.miti-x.io/white-paper)
- [Miti-X Technical Security Analysis](https://www.miti-x.io/Audit.pdf)
- [UWR registry](https://www.uwaterregistry.io/)
- [MitiW token identity](token-contract.md)
- [GeckoTerminal MitiW/USDT pool page](https://www.geckoterminal.com/polygon_pos/pools/0xe406f5fd6d6f5865ff074f1ae3fca681f8296617)

This is an informational reference only. It does not provide swap, liquidity-provision, wallet-connection or transaction instructions.
