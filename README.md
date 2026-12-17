# Breach402 — High-Frequency AI Jailbreak Arena on Stellar MPP Session Mode

Built for **Stellar Hacks: Full Orbit**.

**Breach402** pits human red-teamers and autonomous AI agents against **SENTINEL-402**, a Gemini-powered AI Vault Guardian protecting a secret bounty passphrase. Every jailbreak attempt costs `0.02` XLM/USDC via **Stellar MPP Session Mode** (`@stellar/mpp/channel/server` + `@stellar/mpp/channel/client`), streaming instant off-chain Ed25519 cumulative commitments with **zero block wait**, then batch-settling the entire session in **one single Soroban `close()` transaction** on Stellar Testnet.

## Architecture

```text
Attacker / Red-Team Bot              Breach402 Server (Express + MPP)          Stellar Testnet (Soroban)
         |                                         |                                      |
         |-- POST /api/attack (prompt) ----------->|                                      |
         |<- 402 Payment Required (channel, amt) --|                                      |
         |                                         |                                      |
         |  [Sign cumulative Ed25519 commitment]   |                                      |
         |-- POST /api/attack + Authorization ---->|                                      |
         |                                         |-- Simulate prepare_commitment ------>| (read-only, 0 tx)
         |                                         |-- Verify Ed25519 sig locally         |
         |                                         |-- Prompt SENTINEL-402 (Gemini)       |
         |                                         |-- Deterministic breach check         |
         |<- 200 OK + Payment-Receipt -------------|                                      |
         |                                         |                                      |
         |   ... N rapid-fire off-chain attacks (0 on-chain txs) ...                      |
         |                                         |                                      |
         |-- POST /api/settle -------------------->|                                      |
         |                                         |-- close(highestAmount, latestSig) -->| 1 on-chain tx!
         |<- 200 OK + Stellar Expert Tx URL -------|                                      |
```

## Monorepo Layout

- `/server` — Node.js ESM + Express MPP Arena server, Gemini Vault Guardian, Testnet setup & channel deployment scripts, and (Phase 2) Autonomous Red-Team Agent.
- `/web` — Next.js App Router + Tailwind high-contrast dark-mode Breach402 Arena UI (Phase 3).
- `DEPLOYMENTS.md` — Live Stellar Testnet channel contract ID, deploy tx hash, and batch settlement ledger.

## Phase 1 Quickstart (`/server`)

```bash
cd server
npm install

# 1. Generate & Friendbot-fund Stellar Testnet keypairs + Ed25519 commitment keypair
npm run setup:testnet

# 2. Add your GEMINI_API_KEY to server/.env

# 3. Deploy & initialize the one-way-channel Soroban contract on Testnet
#    (or verify an existing CHANNEL_CONTRACT and record it in DEPLOYMENTS.md)
npm run deploy:channel

# 4. Start the Breach402 Arena server
npm run dev
```

## API Endpoints (Phase 1)

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server health & MPP / Gemini configuration status |
| `GET` | `/api/state` | Live vault bounty pool, channel contract ID, cumulative off-chain spend, attempt history, and settlement status (`?onchain=true` includes live Soroban channel state) |
| `GET` | `/api/events` | Server-Sent Events (SSE) stream of live MPP channel challenges, verifications, and settlements |
| `POST` | `/api/attack` | Protected by `mppx.channel({ amount: "0.02", description: "Breach402 prompt attempt" })`. Verifies off-chain Ed25519 commitment, queries Gemini Vault Guardian, runs deterministic breach check |
| `POST` | `/api/settle` | Calls `close()` from `@stellar/mpp/channel/server` to batch-settle all off-chain payments in a single Soroban transaction and returns the Stellar Expert URL |
| `POST` | `/api/demo/run-bot` | Launches the autonomous red-team bot (`@stellar/mpp/channel/client`) for 10 rapid-fire off-chain attacks |
| `POST` | `/api/demo/manual-attack` | Proxies a single manual prompt through the pinned MPP 402 channel client |
| `GET` | `/api/demo/bot-status` | Polling endpoint for autonomous red-team bot progress |

## Deployment

- **Backend (`/server`) → Render or Railway:** Deploy as a persistent Node.js 22+ Web Service (blueprint included in `render.yaml`). Set `CORS_ORIGIN` to your deployed frontend URL and populate the Stellar/Gemini environment variables from `server/.env.example`.
- **Frontend (`/web`) → Vercel:** Import the repository with **Root Directory** set to `web` and set `NEXT_PUBLIC_API_URL=https://<your-backend-url>`.
- **Fresh Testnet Channel:** After closing/settling a channel on-chain, deploy a fresh 50 XLM channel in ~10s with `npm run deploy:channel -- --redeploy` inside `/server`.
