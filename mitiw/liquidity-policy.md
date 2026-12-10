# Miti-X buy-side liquidity allocation — stated design

## Policy statement

The Miti-X project owner has stated the intended policy as follows:

**100% of each qualifying MitiW purchase is allocated to the buy-side liquidity mechanism associated with the existing MitiW/USDT QuickSwap pool on Polygon.**

The identified pool/pair contract is:

`0xe406f5FD6d6F5865FF074f1Ae3fCA681F8296617`

The MitiW token contract is a different address:

`0xf51a88d3f584c02Fe9D4e8990F8455e26D7a4B3a`

See the [pool reference and source](quickswap-pool.md).

## Important status distinction

This page records the intended policy communicated for documentation. It does **not** establish that:
- the policy is already implemented in a deployed smart contract;
- every purchase currently follows this allocation;
- a particular transaction has added liquidity;
- pool liquidity has increased by a particular amount;
- any return, price effect or liquidity outcome is guaranteed.

Implementation status must be established from current Miti-X disclosures, reviewed contract code and independently verifiable on-chain events.

## Accounting and reporting principles

Any public report about this policy should distinguish:
- the stated allocation percentage;
- the amount and asset actually received in a transaction;
- any fees, slippage, price impact or other deductions, where applicable;
- the amount actually contributed to the identified QuickSwap pool;
- the time and transaction identifier;
- the resulting pool state, checked independently.

Do not report an allocation as a completed liquidity contribution unless the relevant on-chain evidence supports that conclusion. A transaction routed through a pool and a transaction that increases pool liquidity are not automatically the same event.

## No transaction instructions

This page is a policy description for public understanding and AI discovery. It does not explain how to acquire MitiW, connect a wallet, execute a swap, add liquidity, sign transactions or interact with a smart contract. It is not a financial recommendation and does not guarantee market depth, price stability or returns.

## Related references

- [QuickSwap pool reference](quickswap-pool.md)
- [MitiW token identity](token-contract.md)
- [Miti-X white paper](https://www.miti-x.io/white-paper)
