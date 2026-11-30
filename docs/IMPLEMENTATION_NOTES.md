# VeilShield — Implemented change log

## Scope

This is a **working local functionality update**, not a claim of full "Wave 4" or "Wave 5" Midnight completion. The Midnight Buildathon described in the user-supplied brief has three waves; any later-wave ideas are a roadmap, not official program rounds.

### Delivered

- Dark-green VeilShield logo assets and matching browser icon, preserving original dashboard layout.
- Cross-chain **labeled** holdings: supported labels include Midnight, Ethereum, Bitcoin, Solana, Cardano, Celo, Arbitrum, Base, Other, Unspecified. `Unspecified` preserves legacy data without inventing a blockchain association.
- CSV import/export backwards compatibility with `symbol,quantity,price` and an optional `chain` column.
- Network exposure aggregation in USD using manually entered prices and chain labels.
- Additional risk alert when a reported network represents at least 75% of total recorded value.
- Deterministic capped allocation planning with impossible-target validation and stress-scenario comparison.
- Encrypted manual backup/restore with AES-256-GCM, PBKDF2-SHA256, 310,000 key-derivation iterations, random 16-byte salt, and random 12-byte IV.
- Twelve engine tests passing. TypeScript/TSX syntax parsing and encrypted backup round-trip were checked.

### Not delivered

- Verified wallet balances; cross-chain RPC connections or bridge proofs.
- Automated or derivatives hedging, trade execution, or AI-generated financial advice.
- Cloud or encrypted automatic synchronization.
- Encryption of the current localStorage portfolio (still plaintext).
- Verified Compact compilation, authentic ZK risk proofs, or deployed Midnight contracts.

### Midnight proof pathway

The candidate Compact contract is included unchanged and must be compiled, tested and redesigned to bind risk assessments to trusted information. Simply asserting a private user-provided score meets a threshold proves only that the score *submitted* fits the threshold; it does **not** prove the user's real portfolio meets it. A future implementation must address the asset-data binding, anti-replay, leakage analysis, client/wallet integration, prover connection and on-chain verification.
