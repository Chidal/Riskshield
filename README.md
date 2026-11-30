# VeilShield — Private Portfolio Intelligence

**Private portfolio intelligence. Verifiable protection.**

VeilShield is a privacy-first portfolio analysis dashboard developed for the **Midnight ecosystem**. It preserves the original RiskShield/VeilShield dark-green dashboard while offering functional *local* risk analysis and portable encrypted portfolio backups.

> **Status:** Functional local dashboard features. **Midnight proof generation, contract compilation, wallet connectivity, and cross-chain verification are not completed or claimed.**

## What is implemented

| Capability | Status | Notes |
|---|---|---|
| Portfolio entry and CSV import/export | ✅ Implemented | Manual USD prices, no live quotes; accepts optional `chain` column |
| Network exposure breakdown | ✅ Implemented | Groups user-labeled holdings by network; values are not chain-verified |
| Concentration score & risk alerts | ✅ Implemented | Deterministic HHI + position/network concentration rules |
| Stress simulator | ✅ Implemented | User-selected hypothetical price shocks |
| Allocation planner | ✅ Implemented | Compare current vs. user-selected weights |
| Protection planner | ✅ Implemented | Cap maximum holding weight and compare stress results; no orders |
| Encrypted portable backup / restore | ✅ Implemented | Web Crypto AES-256-GCM, PBKDF2-SHA256 (310k iterations); manually copy a backup file between devices |
| Selective disclosure JSON | ✅ Implemented | Self-reported local threshold result; **not** a zero-knowledge proof |
| Midnight Compact contract source | ⚠ Starter only | Uncompiled candidate, not deployed or integrated |
| Private on-chain proofs | ❌ Not yet | Requires real Compact compilation, proving, wallet and trusted-data binding |
| Automated hedging / cloud sync / live prices | ❌ Not yet | No funds are moved, no remote service is connected |

## Design

The existing dark financial dashboard and green accents remain in place. Added features use the same navigation, cards and responsive layout. The updated green shield/crescent/financial-bars logo is included in `frontend/public/veilshield-mark.svg`, `frontend/public/veilshield-brand.webp`, and `frontend/src/app/icon.svg`.

## Project structure

```text
riskshield/                    # Existing folder name retained
├── frontend/                 # Existing Next.js application
│   ├── public/
│   │   ├── veilshield-mark.svg
│   │   └── veilshield-brand.webp
│   ├── src/app/
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── icon.svg
│   ├── src/lib/
│   │   ├── risk.ts
│   │   └── vault.ts
│   ├── tests/risk.test.mjs
│   └── package.json         # Keep your existing file; not overwritten by ZIP
├── contracts/veilshield.compact
├── docs/PRIVACY_MODEL.md
├── docs/IMPLEMENTATION_NOTES.md
├── INSTALL.md
└── README.md
```

## Install into an existing app

1. Back up or commit your current `riskshield` folder.
2. Extract the migration ZIP.
3. Copy its **contents** into your existing `riskshield/` root, merging `frontend/`, `contracts/` and `docs/` directories. **Do not create a second nested `frontend` folder.**
4. From your existing Windows Git Bash terminal, run:

```bash
cd ~/desktop/oando/soso/chd/riskshield/frontend
npm pkg set name=veilshield-frontend
npm pkg set "scripts.dev=next dev --webpack"
npm install lucide-react --cache "$HOME/.npm-riskshield-cache"
npm run dev
```

Open http://localhost:3000 and test the **Network exposure**, **Protection planner**, and **Encrypted backup** tabs. This repository retains your existing Next/React dependencies and accommodates the previous Windows native SWC problem using Webpack.

## Tests

From `frontend/`, on Node 22+:

```bash
node --experimental-strip-types --test tests/risk.test.mjs
```

There are 12 passing engine tests in the supplied test environment. Additionally, the AES-256-GCM backup/decryption round-trip and wrong-passphrase rejection were exercised in Node Web Crypto. TypeScript/TSX files passed syntax parsing. **A production Next.js build and real Midnight execution were not run against your Windows repository.**

## Encrypted backup limitations

- The exported file **is encrypted** and does not contain readable holdings.
- A passphrase of at least 12 characters is required; forgotten passphrases cannot be recovered.
- The browser's existing `localStorage` holdings **remain in plaintext**. Export encryption does not protect local data at rest.
- You can **manually** copy the encrypted file to another device and restore it there; there is **no automatic sync or cloud storage**.
- Do not store seed phrases, private keys, banking secrets, or financial data that cannot safely remain in your browser.

## Security & Midnight technical requirements

The included Compact starter in `contracts/veilshield.compact` is **not a verified compiled contract**. A proper Midnight integration must:

1. Compile an appropriate Compact contract with a supported toolchain and preserve proof of successful compilation.
2. Implement confidential user/witness state and public threshold/commitment handling.
3. Bind assessed scores to an independently verifiable calculation or trusted source; a user-selected fake score must not count as portfolio compliance.
4. Integrate a real Midnight wallet, local prover and testnet transaction flow; write negative privacy tests.
5. Document what is disclosed on-chain and what remains private.

See the [Midnight installation documentation](https://docs.midnight.network/getting-started/installation). The Buildathon brief requires a working Compact contract and demonstrable new Midnight functionality; frontend-only features do not fulfill that requirement.

## License & disclaimer

The Midnight-related files in this package are intended for Apache-2.0 licensing; see `LICENSE`. VeilShield is experimental decision-support software, not regulated investment advice. Scores reflect **concentration**, not full financial risk. The examples are not market quotes.
