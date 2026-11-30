# VeilShield — privacy model and verification plan

## Goal

Allow a user to demonstrate that a concentration-risk score is within a published limit **without publishing portfolio holdings or the score itself**. Midnight's Compact contract is intended to enforce the threshold; only a commitment to a successful assessment is public.

## What the existing frontend actually does

- Locally accepts holdings, prices, and scenarios and calculates concentration (HHI / 100).
- Stores holdings in **unencrypted browser localStorage**. No remote synchronization is used by the provided code.
- Provides a new selective-disclosure tab. The exported JSON omits holdings, prices, quantities, wallet addresses, and portfolio total. It contains a threshold and a local pass/fail statement.
- **Does not create cryptographic proofs**, protect localStorage from device/browser access, or verify any Midnight contract.

## Candidate Compact contract

`contracts/veilshield.compact` checks that a private supplied `Uint<64>` score is <= the publicly configured maximum, then records a salted commitment. **It is not claimed to be compiled or tested yet.** Verify it using toolchain 0.36.1 and adapt as the compiler reports changes. This is a prototype of proving an inequality, not yet a full portfolio audit.

## Required before real attestations

1. Verify the Compact contract compiles and simulate success, failure, repeated commitments, bounds and malicious inputs.
2. Define a trusted and reproducible calculation path for portfolio values; a user must not be able to substitute an arbitrary small score.
3. Bind score attestations to a private portfolio commitment, an authorized data source or a trusted computation, without leaking holdings.
4. Integrate a Midnight Lace-compatible wallet and proof server running locally, deploy a contract on Preview/Preprod and persist verifiable transaction evidence.
5. Document public ledger fields, all disclosed metadata, and any linkability caused by repeated commitments.
6. Ensure no hidden client/cloud uploads; introduce encryption at rest and key management before using real sensitive holdings.

## Disclosure boundaries

| Data | Frontend MVP | Intended Midnight version |
| --- | --- | --- |
| Asset quantity / prices | Local, **unencrypted** | Private witness/client input |
| Individual asset names | Local, exported only by explicit user action | Private unless explicitly shared |
| HHI concentration score | Local / full risk report export | Private circuit input |
| Chosen threshold | Public in limited JSON | Public policy parameter |
| Pass/fail | In downloadable JSON | Successful on-chain proof / attestation |
| Salted commitment | Not generated | On-chain public hash/commitment |

## Testing checklist

- Risk score at / under / over threshold.
- Score 0, score 100, score > 100.
- Repeated submissions and commitment reuse.
- Ledger state and metadata leakage.
- No portfolio data in the limited JSON export.
- ZK proof generation and verification on supported ledger-9 network.

Docs: https://docs.midnight.network/guides/build-a-private-smart-contract and https://docs.midnight.network/relnotes/ledger-9
