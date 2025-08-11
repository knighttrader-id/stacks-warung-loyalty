# WARUNG Loyalty Token — SIP-010 Style (Workshop-Aligned)

Fungible token for loyalty points, aligned with the provided SIP-010 workshop structure.

## Features
- `transfer(amount, from, to, memo?)` — SIP-010 signature (memo is optional `(buff 34)`), requires `from == tx-sender`
- `mint(amount, to)` — owner-only
- `burn(amount, target)` — allowed by `target` or `owner`
- Read-onlys compliant with SIP-010: `get-name`, `get-symbol`, `get-decimals`, `get-total-supply`, `get-balance`

## Quick start
```bash
clarinet test
clarinet console
```
### Console snippets
```clarity
;; Mint (owner only)
(contract-call? .warung-loyalty-token mint u100 'ST1ALICE...)

;; Transfer with no memo
(contract-call? .warung-loyalty-token transfer u30 'ST1ALICE... 'ST1BOB... none)

;; Burn
(contract-call? .warung-loyalty-token burn u10 'ST1ALICE...)
```