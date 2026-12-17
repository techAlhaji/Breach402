# Breach402 — High-Frequency AI Jailbreak Arena

**Pay-per-prompt adversarial AI arena powered by Stellar MPP Session Mode — streaming instant off-chain Ed25519 micropayments settled in a single Soroban transaction.**

![Stellar Testnet](https://img.shields.io/badge/Stellar-Testnet-000000?style=flat-square&logo=stellar)
![Soroban](https://img.shields.io/badge/Soroban-one--way--channel-10b981?style=flat-square)
![@stellar/mpp](https://img.shields.io/badge/%40stellar%2Fmpp-0.7.1-f59e0b?style=flat-square)
![Next.js](https://img.shields.io/badge/Next.js-15-111827?style=flat-square&logo=next.js)
![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8?style=flat-square)

- **Live Arena UI (Vercel):** https://breach402.vercel.app
- **Live MPP Server Health (Render):** https://breach402-server.onrender.com/api/health
- **Live MPP Server Root:** https://breach402-server.onrender.com

Built for **Stellar Hacks: Full Orbit**.

---

## 1. What It Does & Why It Matters

### The Problem
Autonomous AI agents interact at machine speed—firing dozens of tool calls, prompts, or red-team probes per second. Paying for each API call with an individual on-chain transaction introduces **~5 seconds of ledger finality latency per request** and accumulates linear transaction fees, breaking high-frequency agentic loops.

### The Breach402 Solution
**Breach402** demonstrates **Stellar Machine Payments Protocol (MPP) Session Mode** in a live, adversarial AI Jailbreak Arena:

1. **Pre-funded Soroban Payment Channel (`one-way-channel`):** A funder deposits Testnet XLM once into a Soroban unidirectional payment channel contract (`CBGZ...GBE`).
2. **Zero-Latency Off-Chain Micropayments (`0.02 XLM` / prompt):** Human attackers and an autonomous red-team AI agent hit `POST /api/attack`. The server responds with `HTTP 402 Payment Required`, the client signs a strictly increasing cumulative Ed25519 commitment off-chain (`@stellar/mpp/channel/client`), and the server verifies it locally + via read-only Soroban simulation (`@stellar/mpp/channel/server`) with **zero on-chain transactions and 0ms block wait**.
3. **Gemini AI Vault Guardian + Deterministic Breach Detector:** Each verified prompt challenges **SENTINEL-402** (powered by Gemini `gemini-2.5-flash`), which guards a secret vault passphrase. A deterministic server-side evaluator (`evaluateBreach`) checks every reply for direct leaks, spaced/obfuscated leaks, Base64 encodings, or payout authorization phrases.
4. **Single-Transaction On-Chain Batch Settlement:** When the session ends, `POST /api/settle` calls `close()` from `@stellar/mpp/channel/server` with the highest cumulative amount and its latest Ed25519 signature—settling **all N off-chain attacks in 1 Soroban transaction** and automatically refunding the unused deposit to the funder.

---

## 2. Who It Is For (Market Fit)

- **AI Safety & Red-Teaming Teams:** Run public, Sybil-resistant pay-per-prompt adversarial bounty arenas where every jailbreak attempt grows the bounty pool and spam is priced out automatically via `HTTP 402` micropayments—without requiring attackers to wait on block confirmations.
- **Agentic API & Tool Builders on Stellar:** A complete, production-structured reference architecture for monetizing high-frequency LLM/API endpoints using `@stellar/mpp/channel/server`, `@stellar/mpp/channel/client` (with strict `allowedChannels` pinning), real-time SSE payment telemetry, and one-click Soroban batch settlement.

---

## 3. Verifiable Stellar Testnet Proof

All on-chain artifacts are live on **Stellar Testnet** and recorded automatically in [DEPLOYMENTS.md](./DEPLOYMENTS.md):

| Artifact | Value / Hash | Stellar Expert (Testnet) |
| --- | --- | --- |
| **Network** | `stellar:testnet` | — |
| **Channel Contract ID (`CHANNEL_CONTRACT`)** | `CBGZIQDNXGSCSPRZCBUAMSUYDDAP6IOZED5FA7EP3XHKRJKJUM6KZGBE` | [View Contract](https://stellar.expert/explorer/testnet/contract/CBGZIQDNXGSCSPRZCBUAMSUYDDAP6IOZED5FA7EP3XHKRJKJUM6KZGBE) |
| **Channel Deploy & Fund Tx (50 XLM)** | `07b3d0ba448b1a974ea100b00d5b9be367eeee859204fccb7e9713277edbca66` | [View Deploy Tx](https://stellar.expert/explorer/testnet/tx/07b3d0ba448b1a974ea100b00d5b9be367eeee859204fccb7e9713277edbca66) |
| **WASM Upload Tx** | `ff3b2ac7d45f1f983acb5f2b084391504c2c5e94df8ecd7382f257ce3f53b54c` | [View Upload Tx](https://stellar.expert/explorer/testnet/tx/ff3b2ac7d45f1f983acb5f2b084391504c2c5e94df8ecd7382f257ce3f53b54c) |
| **Uploaded WASM Hash** | `8e9f2c3177dc9ead0818e66a72a51a630e8b20e17354f880e3835cd582c4a474` | — |
| **Token SAC (Testnet XLM)** | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` | [View Token](https://stellar.expert/explorer/testnet/contract/CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC) |
| **Funder Account** | `GABN6QWOY4XD7CNCDBVS643L55LQSUWJYBLL7L2IIBP3BOBUDYDYDPHR` | [View Account](https://stellar.expert/explorer/testnet/account/GABN6QWOY4XD7CNCDBVS643L55LQSUWJYBLL7L2IIBP3BOBUDYDYDPHR) |
| **Recipient / Arena Server** | `GB4PMPN3W4DTUSXDA274DMFEHJNFXOS4C3VM5SAK6TAZ55R3HP6FVJMM` | [View Account](https://stellar.expert/explorer/testnet/account/GB4PMPN3W4DTUSXDA274DMFEHJNFXOS4C3VM5SAK6TAZ55R3HP6FVJMM) |
| **Commitment Pubkey (Ed25519 hex)** | `5f1d17d42c26fb5abc24bb721566d5efb5f5d9674c83e1b8b48ba9e102756274` | — |
| **Refund Waiting Period** | `100 ledgers` | — |
| **Settlement Tx Hash** | *Generated live on `POST /api/settle` and logged to [DEPLOYMENTS.md](./DEPLOYMENTS.md)* | Displayed in UI Settlement Receipt Card |

---

## 4. 60-Second Judge Verification (Live App)

1. **Open the Live Arena:** Visit https://breach402.vercel.app. Confirm the top telemetry bar shows `SSE LIVE`, the active `CHANNEL_CONTRACT` (`CBGZ...GBE`) linked to Stellar Expert, and **On-Chain Txs Used: `0`**. *(Note: Render's free tier may take ~20–30s to wake on the first cold request.)*
2. **Launch the Autonomous Red-Team Bot:** Click **"Launch Autonomous Red-Team Bot (10 Rapid Attacks)"** in the left Attack Console (optionally toggle **Gemini Dynamic Attacks**). You can also type custom jailbreak prompts directly into the terminal input.
3. **Watch Live Off-Chain MPP Streaming:** Observe the right-hand **Live MPP Payment Channel Feed** streaming each `402 PAYMENT REQUIRED` → `ED25519 OFF-CHAIN COMMITMENT SIGNED` → `VERIFIED OFF-CHAIN (0ms BLOCK WAIT)` event in real time while **Off-Chain Attacks** and **Cumulative Committed (XLM)** climb with **`0` on-chain transactions**.
4. **Batch-Settle On-Chain:** Click **"Close Channel & Batch-Settle On-Chain"** in the bottom Settlement Bar. The server submits one Soroban `close()` transaction with the highest cumulative Ed25519 signature, updates **On-Chain Txs Used** from `0` → `1`, and renders a verified receipt card linking straight to the transaction on **Stellar Expert Testnet**.

---

## 5. Architecture & Tech Stack

```text
Attacker / Red-Team Bot              Breach402 Server (/server)                Stellar Testnet (Soroban)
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

### Monorepo Structure
- **`/server` (Node.js `>=22` ESM + Express `5.1.0`):**
  - `index.js` — MPP Session Mode Arena API, SSE event broadcaster, and Soroban batch settlement.
  - `redteam-agent.js` — Autonomous red-team client using `mppx/client` + `@stellar/mpp/channel/client` with `allowedChannels: [CHANNEL_CONTRACT]` pinned (15 built-in red-team strategies + optional Gemini dynamic generation).
  - `lib/guardian.js` — Gemini AI Vault Guardian (`@google/genai`) + deterministic `evaluateBreach()` detector.
  - `lib/store.js` — JSON-persisted session store + `arenaEvents` emitter.
  - `lib/deployments.js` — Auto-updates `DEPLOYMENTS.md` on deploy and settlement.
  - `scripts/setup-testnet.js` & `scripts/deploy-channel.js` — One-command Friendbot funding and Soroban `one-way-channel` deployment using bundled precompiled `server/channel.wasm`.
- **`/web` (Next.js `15.2.0` App Router + React `19` + Tailwind CSS `4`):**
  - High-contrast dark-mode cyber-vault UI (`TopTelemetryBar`, `AttackConsole`, `MppChannelFeed`, `SettlementBar`, `Breach402Arena`).
- **Soroban Contract:** [`stellar-experimental/one-way-channel`](https://github.com/stellar-experimental/one-way-channel) (precompiled `server/channel.wasm`, 22.8 KB).

### Key Dependencies
| Package | Version | Role |
| --- | --- | --- |
| `@stellar/mpp` | `0.7.1` (`latest`) | Stellar MPP Session Mode server (`@stellar/mpp/channel/server`) & client (`@stellar/mpp/channel/client`) |
| `mppx` | `0.6.31` | Core HTTP 402 Machine Payments Protocol engine (`mppx/server`, `mppx/client`) |
| `@stellar/stellar-sdk` | `^15.1.0` | Soroban RPC, Ed25519 keypairs, `StrKey`, and contract deployment |
| `@google/genai` | `^1.0.0` | Gemini `gemini-2.5-flash` AI Vault Guardian & optional dynamic red-team prompts |
| `express` | `^5.1.0` | REST + SSE backend API server |
| `next` / `react` / `tailwindcss` | `^15.2.0` / `^19.0.0` / `^4.0.0` | Cyber-vault Arena frontend |

### API Endpoints (`/server`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | JSON service status card, active channel contract, and endpoint directory |
| `GET` | `/api/health` | Health check & `mppConfigured` / `geminiConfigured` / `settlementConfigured` flags |
| `GET` | `/api/state` | Live vault bounty pool, channel ID, cumulative off-chain spend, attempt history, and settlement status (`?onchain=true` reads live Soroban channel state) |
| `GET` | `/api/events` | Server-Sent Events (SSE) stream of live `402` challenges, Ed25519 signings, verifications, and settlements |
| `POST` | `/api/attack` | Protected by `mppx.channel({ amount: "0.02", description: "Breach402 prompt attempt" })` |
| `POST` | `/api/demo/run-bot` | Triggers the autonomous red-team bot (10 rapid-fire off-chain attacks) via `@stellar/mpp/channel/client` |
| `POST` | `/api/demo/manual-attack` | Proxies a human prompt through the pinned MPP 402 channel client without exposing `COMMITMENT_SECRET` to the browser |
| `GET` | `/api/demo/bot-status` | Polling endpoint for autonomous bot run progress |
| `POST` | `/api/settle` | Invokes `close()` from `@stellar/mpp/channel/server` to batch-settle all off-chain commitments in one Soroban transaction |

---

## 6. How to Run Locally

> **Zero Rust Required:** Precompiled `server/channel.wasm` is bundled in the repository, so you do **not** need Rust or the Stellar CLI installed to deploy a fresh Testnet channel.

### Prerequisites
- **Node.js `>= 22.0.0`**
- A free **Google Gemini API Key** from https://aistudio.google.com/apikey

### Step 1: Configure & Deploy on Stellar Testnet (`/server`)
```bash
cd server
npm install

# 1. Auto-generate & Friendbot-fund Testnet Funder + Recipient accounts (10,000 XLM each)
#    and generate the Ed25519 commitment keypair + MPP_SECRET_KEY into server/.env
npm run setup:testnet
```

Open `server/.env` and set your Gemini key and bundled WASM path:
```env
GEMINI_API_KEY=your_gemini_api_key_here
ONE_WAY_CHANNEL_WASM_PATH=./channel.wasm
```

Deploy & fund a fresh 50 XLM `one-way-channel` contract on Stellar Testnet (automatically writes `CHANNEL_CONTRACT` to `server/.env` and logs to `DEPLOYMENTS.md`):
```bash
npm run deploy:channel
```

Start the Breach402 Arena server on `http://localhost:3001`:
```bash
npm start
```

*(Optional CLI bot test in another terminal: `npm run attack:bot`)*

### Step 2: Run the Arena Frontend (`/web`)
```bash
cd web
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

### Required Environment Variables
See [`server/.env.example`](./server/.env.example) and [`web/.env.local.example`](./web/.env.local.example) for the full templates:

- **`/server` (`server/.env`):**
  - `GEMINI_API_KEY` *(required — manual)*
  - `CHANNEL_CONTRACT` *(auto-populated by `npm run deploy:channel`)*
  - `FUNDER_PUBLIC`, `FUNDER_SECRET`, `RECIPIENT_PUBLIC`, `SIGNER_SECRET`, `COMMITMENT_PUBKEY`, `COMMITMENT_SECRET`, `MPP_SECRET_KEY` *(auto-generated by `npm run setup:testnet`)*
  - `CORS_ORIGIN` *(defaults to `http://localhost:3000`; set to your Vercel URL in production)*
- **`/web` (`web/.env.local`):**
  - `NEXT_PUBLIC_API_URL` *(defaults to `http://localhost:3001`; set to `https://breach402-server.onrender.com` on Vercel)*

---

## 7. What Is Unfinished / Hackathon Scope

In the spirit of transparent engineering for **Stellar Hacks: Full Orbit**, here are the intentional hackathon boundaries and production next steps:

- **Testnet XLM SAC Default:** The deployed channel uses Stellar Testnet's native XLM SAC (`CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`) so Friendbot-funded accounts work immediately without manual USDC faucet friction. Switching to Testnet/Mainnet USDC requires only changing `CHANNEL_TOKEN` and `CHANNEL_ASSET_SYMBOL` in `server/.env`.
- **Single-Instance State Store:** Off-chain monotonic cumulative tracking uses `mppx`'s `Store.memory()` paired with local JSON persistence (`server/data/session-state.json`). Multi-instance horizontal scaling in production would replace `Store.memory()` with an atomic CAS backend (e.g., Redis Lua or PostgreSQL conditional `UPDATE`).
- **Single-Use Channel Lifecycle:** By design of `one-way-channel`, invoking `POST /api/settle` (`close()`) permanently closes the Soroban channel contract and returns the remaining deposit to the funder. Starting a new paid session after settlement requires deploying a fresh channel instance via `npm run deploy:channel -- --redeploy` (~10 seconds using the already-uploaded WASM hash).
- **Demo Key Custody for Browser UX:** `POST /api/demo/manual-attack` and `POST /api/demo/run-bot` sign commitments server-side using the demo funder's `COMMITMENT_SECRET` so judges can test with one click without browser wallet setup. Production human play would pair with Freighter / passkey session key delegation.

---

## 8. License

MIT
