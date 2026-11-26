# RiskShield AI

**AI-powered crypto portfolio risk intelligence and protection assistant**

> **Protect your portfolio before the market moves against you.**

RiskShield AI is a portfolio analytics and decision-support application being developed for the **SoSoValue WaveHack Buildathon**. It is designed to help crypto investors understand portfolio concentration, volatility, correlated holdings, potential drawdowns, and market conditions through transparent calculations and evidence-backed AI explanations.

RiskShield AI is **not** a trading bot, custodian, or guarantee against losses. The initial release focuses on research, risk monitoring, simulations, and user-controlled allocation planning.

## Project status

**In development — frontend setup phase.** The product description, planned features, and architecture below represent the target MVP; they should not be interpreted as completed or live functionality. The project is being initialized directly inside the `frontend/` folder of the repository. Backend services and third-party integrations will be added and verified incrementally.

## MVP goals

1. **Portfolio overview:** Import holdings using manual entry or CSV; display asset weights, total value, and concentration.
2. **Transparent risk scoring:** Compute and explain portfolio metrics using explicit, documented assumptions.
3. **Risk alerts:** Identify high concentration, volatility, correlated exposure, and material changes in market conditions.
4. **Stress testing:** Simulate hypothetical BTC, ETH, and broad-market shocks; show estimated portfolio effects.
5. **AI-generated explanations:** Summarize calculated results, describe risk drivers, and distinguish facts from assumptions.
6. **Allocation comparison:** Compare current versus proposed portfolio weights, with estimated risk changes and simulated trade previews.

### Future enhancements

- Read-only wallet-based portfolio discovery.
- Scheduled risk checks and configurable notifications.
- SoDEX data and transaction previews, subject to available API permissions.
- Explicitly approved trading transactions only if separately implemented, supported, and tested.

## Technology stack

| Layer | Technology | Role |
| --- | --- | --- |
| Web application | Next.js, React, TypeScript | Dashboard and user flows |
| Interface | Tailwind CSS, shadcn/ui, Lucide | Responsive UI components |
| Client data | TanStack Query, Axios, Zustand | API requests, caching, local state |
| Charts | Recharts, Lightweight Charts, D3 | Allocation, performance, market visualizations |
| Forms | React Hook Form, Zod | Validated portfolio and simulation inputs |
| API (planned) | Python, FastAPI, Pydantic | Risk calculations and authenticated endpoints |
| Analytics (planned) | NumPy, Pandas, SciPy | Volatility, correlations, scenarios |
| AI (planned) | OpenAI API | Evidence-grounded explanatory reports |
| Market data (planned) | SoSoValue API | Market intelligence, subject to API access |
| Data storage (planned) | Supabase / PostgreSQL | Portfolios, alerts, snapshots |
| Wallet (optional) | wagmi, viem | Read-only wallet access and optional signing |
| Tests | Vitest, Testing Library; Pytest (planned) | UI and risk-engine verification |
| Deployment (planned) | Vercel (web), Railway (API) | Hosted demonstration |

**Design principle:** Financial metrics and risk scores come from deterministic, testable analytics. The language model explains calculations and should not invent numbers or assert certain future outcomes.

## Repository structure

The intended repository layout is:

```text
riskshield/
├── frontend/                 # Next.js application (created first)
│   ├── public/
│   ├── src/
│   │   ├── app/              # App Router pages and layouts
│   │   ├── components/       # Reusable UI and charts (planned)
│   │   ├── features/         # Portfolio, risk, simulation, wallet (planned)
│   │   ├── hooks/            # Shared React hooks (planned)
│   │   ├── lib/              # Utilities and configuration (planned)
│   │   ├── services/         # API clients (planned)
│   │   ├── stores/           # State management (planned)
│   │   └── types/            # TypeScript types (planned)
│   ├── package.json
│   └── .env.local            # Local secrets; do not commit
├── backend/                  # FastAPI service (planned)
├── docs/                     # Architecture, methodology, updates (planned)
└── README.md
```

Folders marked *planned* may not exist yet.

## Getting started

### Prerequisites

- Node.js **20.19+** or a supported Node.js 22/24 release for the selected Next.js/tooling versions; verify actual package requirements.
- npm
- Git
- Python 3.11+ **later**, when setting up the FastAPI backend.

The development environment used so far has Node.js **v22.17.0** and npm **10.5.2**. If a newly installed package requires a newer Node release, upgrade Node before changing dependencies.

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL> riskshield
cd riskshield
```

Replace the placeholder with the actual repository URL. If you already have the repository locally, skip cloning.

### 2. Install and run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**.

> The Next.js app lives **directly inside `frontend/`**. Do not create another `frontend/frontend` or `frontend/my-app` directory.

If `frontend/` has not been initialized yet, run the following from the repository root:

```bash
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

### 3. Environment variables

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_APP_NAME="RiskShield AI"
NEXT_PUBLIC_API_URL="http://localhost:8000"

# Configure when Supabase is enabled
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Configure only if wallet connection is implemented
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
```

These variables are placeholders until the corresponding integrations are implemented. `NEXT_PUBLIC_*` variables are exposed to the browser; **never put private API keys in them**.

Keep server-side credentials such as `SOSOVALUE_API_KEY`, `OPENAI_API_KEY`, and database service credentials in backend-only environment variables once that service exists. Do not commit `.env.local`, `.env`, access tokens, or private keys.

### 4. Common commands

From `frontend/`:

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server after build
npm run lint     # Only if defined in package.json
```

Testing can be enabled after the dependencies and configuration are installed:

```bash
npm run test:run
```

`test:run` is **not guaranteed to exist** until the script is added to `frontend/package.json`.

### 5. Testing dependency troubleshooting

During initial setup, npm reported `ERESOLVE` peer-dependency issues involving Vite/Vitest, `@types/node`, Babel, and Testing Library. Prefer resolving compatible versions in `package.json` over using `npm install --force` or `--legacy-peer-deps`. Inspect the actual installed dependency graph with:

```bash
node -v
npm -v
npm ls vitest vite @types/node @testing-library/jest-dom
```

For a Next.js application, `@vitejs/plugin-react` is not required for the baseline Vitest configuration. Consult your lockfile and package documentation before pinning additional versions.

## Risk analytics methodology (proposed)

The initial risk engine will evaluate:

- **Concentration:** Single-asset exposure and portfolio concentration measures, such as the Herfindahl–Hirschman Index.
- **Volatility:** Rolling realized volatility of asset and portfolio returns using an explicit sampling window.
- **Correlation:** Asset return correlations and portfolio covariance, where data coverage permits.
- **Drawdown:** Historical peak-to-trough declines and scenario-specific modeled losses.
- **Liquidity:** Available liquidity or market depth indicators, only when the source supplies reliable data.

A configurable weighted composite score may help users compare scenarios, but its component weights must be disclosed, calibrated, and tested. Missing data must be shown as unavailable, not replaced with fabricated estimates. Simulations are hypothetical and are not forecasts.

## Data and AI safeguards

- Prefer verified SoSoValue data where supported; show timestamps and sources.
- Distinguish historical observations, model assumptions, estimates, and simulated results.
- Show clear methodology for portfolio metrics and risk scores.
- Avoid automated execution in the MVP; trade previews are informational only.
- Require user approval for any future on-chain action.
- Keep exchange API secrets, private keys, and sensitive data off the client.
- Never describe an AI-generated recommendation as a guaranteed outcome.

## Buildathon alignment

RiskShield AI is designed around the SoSoValue WaveHack themes of practical user value, working software, thoughtful financial workflows, market-data integration, and clear interface design. Its intended demonstration flow is:

**Import portfolio → calculate exposure → identify risk → run stress scenario → compare allocation options → explain results.**

The team should verify current event dates, submission rules, permitted SoSoValue datasets, and SoDEX eligibility against the official buildathon materials before submission.

### Submission checklist

- [ ] Public GitHub repository with reproducible installation steps
- [ ] Working hosted application and demo account or example portfolio
- [ ] Verified SoSoValue API integration
- [ ] Explainable, tested risk calculations
- [ ] Demonstrated risk alerts and stress-testing workflow
- [ ] Public project overview and architecture notes
- [ ] Progress changelog and key milestones
- [ ] Short product demo video, if required or recommended
- [ ] Verification of current program requirements and deadline

## Development milestones

| Phase | Deliverable | Status |
| --- | --- | --- |
| 1 | Initialize Next.js frontend and install UI dependencies | In progress |
| 2 | Portfolio import and analytics dashboard | Planned |
| 3 | Risk calculation engine and alerts | Planned |
| 4 | Stress testing and allocation comparisons | Planned |
| 5 | AI explanations and source attribution | Planned |
| 6 | Integration tests, deployment, and demo | Planned |

## Contributing

Contributions, bug reports, and suggestions are welcome once the repository's contribution workflow is established. When submitting changes, describe the behavior, tests run, and any changes to financial assumptions or risk methodology.

## License

**Not yet specified.** Add a `LICENSE` file before claiming an open-source license or distributing the project under defined reuse terms.

## Disclaimer

RiskShield AI is an educational and analytical decision-support tool. It does **not** provide personalized investment advice, guarantee returns, or protect against all market losses. Cryptocurrency investments involve significant risk. Users remain responsible for their investment and transaction decisions.
