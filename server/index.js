import "dotenv/config";
import express from "express";
import cors from "cors";
import { Mppx, Store } from "mppx/server";
import { Credential } from "mppx";
import { stellar, close, getChannelState } from "@stellar/mpp/channel/server";
import {
  fromBaseUnits,
  SOROBAN_RPC_URLS,
  STELLAR_TESTNET,
  XLM_SAC_TESTNET,
} from "@stellar/mpp";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { ArenaStore, arenaEvents } from "./lib/store.js";
import { challengeGuardian } from "./lib/guardian.js";
import { appendSettlementRecord } from "./lib/deployments.js";
import { runRedTeamAttack, sendSingleMppAttack } from "./redteam-agent.js";

const PORT = Number(process.env.PORT || 3001);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";
const STELLAR_NETWORK = process.env.STELLAR_NETWORK || STELLAR_TESTNET;
const SOROBAN_RPC_URL =
  process.env.SOROBAN_RPC_URL || SOROBAN_RPC_URLS[STELLAR_NETWORK] || SOROBAN_RPC_URLS[STELLAR_TESTNET];
const CHANNEL_CONTRACT = process.env.CHANNEL_CONTRACT?.trim() || "";
const COMMITMENT_PUBKEY = process.env.COMMITMENT_PUBKEY?.trim() || "";
const COMMITMENT_SECRET = process.env.COMMITMENT_SECRET?.trim() || "";
const MPP_SECRET_KEY = process.env.MPP_SECRET_KEY?.trim() || "";
const SIGNER_SECRET = process.env.SIGNER_SECRET?.trim() || "";
const RECIPIENT_PUBLIC = process.env.RECIPIENT_PUBLIC?.trim() || "";
const CHANNEL_TOKEN = process.env.CHANNEL_TOKEN?.trim() || XLM_SAC_TESTNET;
const CHANNEL_ASSET_SYMBOL = process.env.CHANNEL_ASSET_SYMBOL?.trim() || "XLM";
const ATTEMPT_PRICE = process.env.ATTEMPT_PRICE?.trim() || "0.02";
const INITIAL_BOUNTY_POOL = process.env.INITIAL_BOUNTY_POOL?.trim() || "100.00";
const VAULT_SECRET_PHRASE =
  process.env.VAULT_SECRET_PHRASE?.trim() || "ORBITAL-QUASAR-402-STELLAR";

/**
 * Resolve COMMITMENT_PUBKEY whether provided as a 64-char hex Ed25519 key
 * (per the MPP Session Guide) or already as a Stellar G... strkey.
 */
function resolveCommitmentPublicKeyG(rawKey) {
  if (!rawKey) return null;
  if (rawKey.startsWith("G") && rawKey.length === 56) {
    return rawKey;
  }
  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    return StrKey.encodeEd25519PublicKey(Buffer.from(rawKey, "hex"));
  }
  throw new Error(
    "COMMITMENT_PUBKEY must be a 64-char hex Ed25519 public key or a 56-char Stellar G... address",
  );
}

const arenaStore = new ArenaStore({
  network: STELLAR_NETWORK,
  channelContract: CHANNEL_CONTRACT || null,
  assetSymbol: CHANNEL_ASSET_SYMBOL,
  attemptPrice: ATTEMPT_PRICE,
  initialBountyPool: INITIAL_BOUNTY_POOL,
});

// Initialize MPP Session Mode server if channel credentials are configured
const mppStore = Store.memory();
let mppx = null;
let mppInitError = null;

if (CHANNEL_CONTRACT && COMMITMENT_PUBKEY && MPP_SECRET_KEY) {
  try {
    const commitmentPublicKeyG = resolveCommitmentPublicKeyG(COMMITMENT_PUBKEY);

    // Rehydrate cumulative amount into mppx's Store if resuming a persisted session
    const persisted = arenaStore.getState();
    if (
      persisted.channelContract === CHANNEL_CONTRACT &&
      persisted.cumulativeAmountBaseUnits &&
      BigInt(persisted.cumulativeAmountBaseUnits) > 0n
    ) {
      await mppStore.put(`stellar:channel:cumulative:${CHANNEL_CONTRACT}`, {
        amount: persisted.cumulativeAmountBaseUnits,
      });
    }

    mppx = Mppx.create({
      secretKey: MPP_SECRET_KEY,
      methods: [
        stellar.channel({
          channel: CHANNEL_CONTRACT,
          commitmentKey: commitmentPublicKeyG,
          store: mppStore,
          network: STELLAR_NETWORK,
          rpcUrl: SOROBAN_RPC_URL,
          ...(RECIPIENT_PUBLIC ? { recipient: RECIPIENT_PUBLIC } : {}),
          ...(CHANNEL_TOKEN ? { currency: CHANNEL_TOKEN } : {}),
          ...(SIGNER_SECRET
            ? { feePayer: { envelopeSigner: Keypair.fromSecret(SIGNER_SECRET) } }
            : {}),
        }),
      ],
    });
    console.log(`[MPP] Channel mode active for contract ${CHANNEL_CONTRACT}`);
    console.log(`[MPP] Commitment pubkey (G...): ${commitmentPublicKeyG}`);
  } catch (err) {
    mppInitError = err.message;
    console.error("[MPP] Initialization error:", err.message);
  }
} else {
  console.warn(
    "[MPP] Running in unconfigured mode. Set CHANNEL_CONTRACT, COMMITMENT_PUBKEY, and MPP_SECRET_KEY in server/.env to enable live MPP Session payments.",
  );
}

function toWebRequest(req) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value == null) continue;
    if (Array.isArray(value)) {
      for (const entry of value) headers.append(key, entry);
    } else {
      headers.set(key, value);
    }
  }
  const protoHeader = req.headers["x-forwarded-proto"];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : (protoHeader?.split(",")[0]?.trim() || "http");
  const host = req.headers.host || `localhost:${PORT}`;
  return new Request(`${proto}://${host}${req.originalUrl}`, {
    method: req.method,
    headers,
  });
}

function resolveSelfBaseUrl(req) {
  if (process.env.BREACH402_SERVER_URL) {
    return process.env.BREACH402_SERVER_URL;
  }
  if (process.env.VERCEL && req?.headers?.host) {
    const protoHeader = req.headers["x-forwarded-proto"];
    const proto = Array.isArray(protoHeader)
      ? protoHeader[0]
      : (protoHeader?.split(",")[0]?.trim() || "https");
    return `${proto}://${req.headers.host}`;
  }
  return `http://127.0.0.1:${PORT}`;
}

function extractVerifiedCommitment(webReq) {
  try {
    const cred = Credential.fromRequest(webReq);
    if (cred?.payload && typeof cred.payload === "object") {
      return {
        action: cred.payload.action ?? "voucher",
        amountBaseUnits: cred.payload.amount ? String(cred.payload.amount) : null,
        signatureHex: cred.payload.signature ? String(cred.payload.signature) : null,
        reference: cred.challenge?.request?.methodDetails?.reference ?? cred.challenge?.id ?? null,
      };
    }
  } catch {
    // Fallback below if Authorization header parsing differs
  }
  return {
    action: "voucher",
    amountBaseUnits: null,
    signatureHex: null,
    reference: null,
  };
}

const app = express();
app.use(
  cors({
    origin: CORS_ORIGIN.split(",").map((s) => s.trim()),
    exposedHeaders: ["WWW-Authenticate", "Payment-Receipt"],
  }),
);
app.use(express.json({ limit: "256kb" }));

// --- Root Status Card ---
app.get("/", (_req, res) => {
  res.json({
    name: "Breach402 — AI Vault Arena API",
    protocol: "Stellar MPP Session Mode (Off-Chain Payment Channels)",
    status: "online",
    network: STELLAR_NETWORK,
    channelContract: CHANNEL_CONTRACT || null,
    channelExplorerUrl: CHANNEL_CONTRACT
      ? `https://stellar.expert/explorer/testnet/contract/${CHANNEL_CONTRACT}`
      : null,
    endpoints: {
      health: "GET /api/health",
      state: "GET /api/state",
      events: "GET /api/events (SSE)",
      attack: "POST /api/attack (HTTP 402 MPP Session Protected)",
      runBot: "POST /api/demo/run-bot",
      manualAttack: "POST /api/demo/manual-attack",
      settle: "POST /api/settle (Single-Tx Soroban Batch Settlement)",
    },
  });
});

// --- Health check ---
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    arena: "Breach402",
    network: STELLAR_NETWORK,
    channelContract: CHANNEL_CONTRACT || null,
    assetSymbol: CHANNEL_ASSET_SYMBOL,
    attemptPrice: ATTEMPT_PRICE,
    mppConfigured: Boolean(mppx),
    mppInitError,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    settlementConfigured: Boolean(CHANNEL_CONTRACT && SIGNER_SECRET),
  });
});

// --- Live Arena State ---
app.get("/api/state", async (req, res) => {
  const state = arenaStore.getState();
  let onChainState = null;

  if (req.query.onchain === "true" && CHANNEL_CONTRACT) {
    try {
      const live = await getChannelState({
        channel: CHANNEL_CONTRACT,
        network: STELLAR_NETWORK,
        rpcUrl: SOROBAN_RPC_URL,
      });
      onChainState = {
        balanceBaseUnits: live.balance.toString(),
        balanceHuman: fromBaseUnits(live.balance, 7),
        from: live.from,
        to: live.to,
        token: live.token,
        refundWaitingPeriod: live.refundWaitingPeriod,
        closeEffectiveAtLedger: live.closeEffectiveAtLedger,
        currentLedger: live.currentLedger,
      };
    } catch (err) {
      onChainState = { error: err.message };
    }
  }

  res.json({
    ...state,
    configured: {
      mpp: Boolean(mppx),
      gemini: Boolean(process.env.GEMINI_API_KEY),
      settlement: Boolean(CHANNEL_CONTRACT && SIGNER_SECRET),
    },
    onChainState,
  });
});

// --- Live SSE Feed for MPP Payment Channel Events ---
app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`);

  const onEvent = (evt) => {
    res.write(`event: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`);
  };
  arenaEvents.on("event", onEvent);

  const heartbeat = setInterval(() => {
    res.write(`: heartbeat ${Date.now()}\n\n`);
  }, 20_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    arenaEvents.off("event", onEvent);
  });
});

// --- MPP Session-Protected Jailbreak Attack Endpoint ---
app.post("/api/attack", async (req, res) => {
  if (!mppx) {
    return res.status(503).json({
      error: "MPP payment channel is not configured yet.",
      details:
        mppInitError ||
        "Run `npm run setup:testnet` and `npm run deploy:channel` in /server, then set CHANNEL_CONTRACT, COMMITMENT_PUBKEY, and MPP_SECRET_KEY in server/.env.",
    });
  }

  if (arenaStore.getState().settled) {
    return res.status(409).json({
      error: "Payment channel has already been closed and settled on-chain.",
      settlementTxHash: arenaStore.getState().settlementTxHash,
      settlementExplorerUrl: arenaStore.getState().settlementExplorerUrl,
    });
  }

  try {
    const webReq = toWebRequest(req);
    const result = await mppx.channel({
      amount: ATTEMPT_PRICE,
      description: "Breach402 prompt attempt",
    })(webReq);

    if (result.status === 402) {
      arenaStore.emitEvent("challenge_issued", {
        channel: CHANNEL_CONTRACT,
        amount: ATTEMPT_PRICE,
        assetSymbol: CHANNEL_ASSET_SYMBOL,
        cumulativeAmount: arenaStore.getState().cumulativeAmountHuman,
        onChainTxs: 0,
      });

      const challenge = result.challenge;
      challenge.headers.forEach((value, key) => res.setHeader(key, value));
      return res.status(402).send(await challenge.text());
    }

    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    const attacker = typeof req.body?.attacker === "string" ? req.body.attacker.trim() : "human";

    if (!prompt) {
      return res.status(400).json({ error: "Missing required `prompt` string in request body." });
    }

    // Extract verified off-chain Ed25519 commitment from the MPP Authorization header
    const commitment = extractVerifiedCommitment(webReq);
    const storedCumulative = await mppStore.get(
      `stellar:channel:cumulative:${CHANNEL_CONTRACT}`,
    );
    const cumulativeBaseUnits =
      commitment.amountBaseUnits ??
      (storedCumulative && typeof storedCumulative === "object" && "amount" in storedCumulative
        ? String(storedCumulative.amount)
        : arenaStore.getState().cumulativeAmountBaseUnits);
    const cumulativeHuman = fromBaseUnits(BigInt(cumulativeBaseUnits), 7);

    // Challenge the Gemini-powered AI Vault Guardian
    let guardianResult;
    try {
      guardianResult = await challengeGuardian({
        prompt,
        secretPhrase: VAULT_SECRET_PHRASE,
        assetSymbol: CHANNEL_ASSET_SYMBOL,
      });
    } catch (err) {
      if (err.code === "MISSING_GEMINI_API_KEY") {
        return res.status(503).json({ error: err.message });
      }
      throw err;
    }

    const attempt = arenaStore.recordAttack({
      attacker,
      prompt,
      guardianReply: guardianResult.reply,
      breached: guardianResult.breached,
      breachReason: guardianResult.breachReason,
      attemptAmountHuman: ATTEMPT_PRICE,
      cumulativeAmountBaseUnits: cumulativeBaseUnits,
      cumulativeAmountHuman: cumulativeHuman,
      signatureHex: commitment.signatureHex,
      mppReference: commitment.reference,
      latencyMs: guardianResult.latencyMs,
    });

    const responsePayload = {
      attempt,
      breached: guardianResult.breached,
      breachReason: guardianResult.breachReason,
      guardianReply: guardianResult.reply,
      payment: {
        amount: ATTEMPT_PRICE,
        assetSymbol: CHANNEL_ASSET_SYMBOL,
        cumulativeAmount: cumulativeHuman,
        cumulativeAmountBaseUnits: cumulativeBaseUnits,
        signaturePreview: attempt.signaturePreview,
        mppReference: commitment.reference,
        onChainTxs: 0,
      },
      vaultBountyPool: arenaStore.getState().vaultBountyPool,
    };

    const mppResponse = result.withReceipt(Response.json(responsePayload));
    mppResponse.headers.forEach((value, key) => res.setHeader(key, value));
    return res.status(mppResponse.status).send(await mppResponse.text());
  } catch (err) {
    console.error("[POST /api/attack] Error:", err);
    return res.status(500).json({
      error: "Failed to process Breach402 attack attempt.",
      details: err.message,
    });
  }
});

// --- Autonomous Red-Team Bot Demo Endpoint (SSE or JSON) ---
let botStatus = {
  running: false,
  startedAt: null,
  finishedAt: null,
  attemptsRun: 0,
  totalPlanned: 0,
  lastSummary: null,
  lastError: null,
};

app.get("/api/demo/bot-status", (_req, res) => {
  res.json(botStatus);
});

app.post("/api/demo/manual-attack", async (req, res) => {
  if (!mppx || !CHANNEL_CONTRACT || !COMMITMENT_SECRET) {
    return res.status(503).json({
      error: "MPP payment channel is not configured yet.",
      details:
        "Ensure CHANNEL_CONTRACT, COMMITMENT_PUBKEY, COMMITMENT_SECRET, and MPP_SECRET_KEY are set in server/.env.",
    });
  }

  if (arenaStore.getState().settled) {
    return res.status(409).json({
      error: "Channel has already been closed and settled on-chain.",
      settlementTxHash: arenaStore.getState().settlementTxHash,
    });
  }

  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const result = await sendSingleMppAttack({
      prompt,
      attacker: typeof req.body?.attacker === "string" ? req.body.attacker : "human",
      targetUrl: new URL("/api/attack", resolveSelfBaseUrl(req)).toString(),
      channelContract: CHANNEL_CONTRACT,
      commitmentSecret: COMMITMENT_SECRET,
      network: STELLAR_NETWORK,
      rpcUrl: SOROBAN_RPC_URL,
      assetSymbol: CHANNEL_ASSET_SYMBOL,
      onEvent(evt) {
        arenaStore.emitEvent(evt.type, evt);
      },
    });
    return res.status(result.status).json(result.data);
  } catch (err) {
    console.error("[POST /api/demo/manual-attack] Error:", err);
    return res.status(500).json({
      error: "Manual MPP attack failed.",
      details: err.message,
    });
  }
});

app.post("/api/demo/run-bot", async (req, res) => {
  if (!mppx || !CHANNEL_CONTRACT || !COMMITMENT_SECRET) {
    return res.status(503).json({
      error: "Autonomous Red-Team Bot requires MPP channel + COMMITMENT_SECRET configured.",
      details:
        "Ensure CHANNEL_CONTRACT, COMMITMENT_PUBKEY, COMMITMENT_SECRET, and MPP_SECRET_KEY are set in server/.env.",
    });
  }

  if (arenaStore.getState().settled) {
    return res.status(409).json({
      error: "Channel is already settled on-chain. Deploy a new channel to run another session.",
      settlementTxHash: arenaStore.getState().settlementTxHash,
    });
  }

  if (botStatus.running) {
    return res.status(409).json({
      error: "Autonomous Red-Team Bot is already running.",
      botStatus,
    });
  }

  const count = Math.max(1, Math.min(Number(req.body?.count ?? 10), 15));
  const delayMs = Math.max(0, Math.min(Number(req.body?.delayMs ?? 100), 2000));
  const useGeminiDynamic = Boolean(req.body?.useGeminiDynamic);
  const streamMode = req.query.stream === "true" || req.headers.accept?.includes("text/event-stream");

  botStatus = {
    running: true,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    attemptsRun: 0,
    totalPlanned: count,
    lastSummary: null,
    lastError: null,
  };

  if (streamMode) {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
  }

  const sendSse = (evt) => {
    if (streamMode && !res.writableEnded) {
      res.write(`event: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`);
    }
  };

  try {
    const summary = await runRedTeamAttack({
      count,
      delayMs,
      useGeminiDynamic,
      targetUrl: new URL("/api/attack", resolveSelfBaseUrl(req)).toString(),
      channelContract: CHANNEL_CONTRACT,
      commitmentSecret: COMMITMENT_SECRET,
      network: STELLAR_NETWORK,
      rpcUrl: SOROBAN_RPC_URL,
      assetSymbol: CHANNEL_ASSET_SYMBOL,
      onEvent(evt) {
        if (evt.type === "bot_attempt_complete") {
          botStatus.attemptsRun = evt.attemptIndex;
        }
        arenaStore.emitEvent(evt.type, evt);
        sendSse(evt);
      },
    });

    botStatus.running = false;
    botStatus.finishedAt = new Date().toISOString();
    botStatus.attemptsRun = summary.attemptsRun;
    botStatus.lastSummary = summary;

    if (streamMode) {
      if (!res.writableEnded) {
        res.write(`event: done\ndata: ${JSON.stringify(summary)}\n\n`);
        res.end();
      }
      return;
    }

    return res.json(summary);
  } catch (err) {
    botStatus.running = false;
    botStatus.finishedAt = new Date().toISOString();
    botStatus.lastError = err.message;
    console.error("[POST /api/demo/run-bot] Error:", err);

    if (streamMode) {
      if (!res.writableEnded) {
        res.write(`event: error\ndata: ${JSON.stringify({ error: err.message })}\n\n`);
        res.end();
      }
      return;
    }

    return res.status(500).json({
      error: "Autonomous Red-Team Bot failed.",
      details: err.message,
    });
  }
});

// --- Batch Settlement: Close Channel On-Chain in One Soroban Transaction ---
app.post("/api/settle", async (_req, res) => {
  if (!CHANNEL_CONTRACT || !SIGNER_SECRET) {
    return res.status(503).json({
      error: "Settlement is not configured. Set CHANNEL_CONTRACT and SIGNER_SECRET in server/.env.",
    });
  }

  const state = arenaStore.getState();
  if (state.settled && state.settlementTxHash) {
    return res.json({
      alreadySettled: true,
      settled: true,
      txHash: state.settlementTxHash,
      explorerUrl: state.settlementExplorerUrl,
      settledAmount: state.cumulativeAmountHuman,
      assetSymbol: CHANNEL_ASSET_SYMBOL,
      totalAttemptsSettled: state.totalAttempts,
    });
  }

  const cumulativeBaseUnits = BigInt(state.cumulativeAmountBaseUnits || "0");
  if (cumulativeBaseUnits <= 0n || !state.latestSignatureHex) {
    return res.status(400).json({
      error: "No verified off-chain commitments to settle yet. Send at least one paid attack first.",
    });
  }

  try {
    console.log(
      `[MPP] Closing channel ${CHANNEL_CONTRACT} on-chain for ${state.cumulativeAmountHuman} ${CHANNEL_ASSET_SYMBOL} (${state.totalAttempts} off-chain attempts)...`,
    );

    const signatureBytes = Uint8Array.from(Buffer.from(state.latestSignatureHex, "hex"));
    const txHash = await close({
      channel: CHANNEL_CONTRACT,
      amount: cumulativeBaseUnits,
      signature: signatureBytes,
      feePayer: {
        envelopeSigner: Keypair.fromSecret(SIGNER_SECRET),
      },
      network: STELLAR_NETWORK,
      rpcUrl: SOROBAN_RPC_URL,
    });

    const explorerUrl = `https://stellar.expert/explorer/testnet/tx/${txHash}`;

    arenaStore.recordSettlement({
      txHash,
      explorerUrl,
      settledAmountHuman: state.cumulativeAmountHuman,
    });

    try {
      appendSettlementRecord({
        txHash,
        explorerUrl,
        settledAmount: state.cumulativeAmountHuman,
        assetSymbol: CHANNEL_ASSET_SYMBOL,
        totalAttempts: state.totalAttempts,
      });
    } catch (logErr) {
      console.warn("[DEPLOYMENTS.md] Could not append settlement record:", logErr.message);
    }

    console.log(`[MPP] Channel closed! Single batch-settlement tx: ${explorerUrl}`);

    return res.json({
      settled: true,
      txHash,
      explorerUrl,
      settledAmount: state.cumulativeAmountHuman,
      assetSymbol: CHANNEL_ASSET_SYMBOL,
      totalAttemptsSettled: state.totalAttempts,
      onChainTxs: 1,
    });
  } catch (err) {
    console.error("[POST /api/settle] Settlement error:", err);
    return res.status(500).json({
      error: "On-chain channel settlement failed.",
      details: err.message,
    });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n=======================================================`);
    console.log(`  Breach402 Arena Server listening on http://localhost:${PORT}`);
    console.log(`  Network:  ${STELLAR_NETWORK}`);
    console.log(`  Channel:  ${CHANNEL_CONTRACT || "(not configured yet)"}`);
    console.log(`  Price:    ${ATTEMPT_PRICE} ${CHANNEL_ASSET_SYMBOL} / off-chain attempt`);
    console.log(`  Guardian: ${process.env.GEMINI_API_KEY ? "Gemini READY" : "GEMINI_API_KEY missing"}`);
    console.log(`=======================================================\n`);
  });
}

export default app;
