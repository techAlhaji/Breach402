import { EventEmitter } from "node:events";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = resolve(__dirname, "../data/session-state.json");

export const arenaEvents = new EventEmitter();
arenaEvents.setMaxListeners(100);

function createInitialState(config = {}) {
  const initialPool = Number.parseFloat(config.initialBountyPool ?? "100.00");
  return {
    arenaName: "Breach402",
    network: config.network ?? "stellar:testnet",
    channelContract: config.channelContract ?? null,
    assetSymbol: config.assetSymbol ?? "XLM",
    attemptPrice: config.attemptPrice ?? "0.02",
    initialBountyPool: Number.isFinite(initialPool) ? initialPool : 100.0,
    vaultBountyPool: Number.isFinite(initialPool) ? initialPool : 100.0,
    totalAttempts: 0,
    onChainTxs: 0,
    cumulativeAmountBaseUnits: "0",
    cumulativeAmountHuman: "0.00",
    latestSignatureHex: null,
    breached: false,
    breachedAt: null,
    breachedBy: null,
    breachReason: null,
    settled: false,
    settlementTxHash: null,
    settlementExplorerUrl: null,
    settledAt: null,
    attacks: [],
    channelEvents: [],
    updatedAt: new Date().toISOString(),
  };
}

export class ArenaStore {
  constructor(config = {}) {
    this.config = config;
    this.state = this._load();
    // Keep runtime config in sync if env changed (e.g. new channel deployed)
    if (config.channelContract && this.state.channelContract !== config.channelContract) {
      this.state = createInitialState(config);
      this._persist();
    } else {
      this.state.network = config.network ?? this.state.network;
      this.state.assetSymbol = config.assetSymbol ?? this.state.assetSymbol;
      this.state.attemptPrice = config.attemptPrice ?? this.state.attemptPrice;
    }
  }

  _load() {
    try {
      if (existsSync(DATA_FILE)) {
        const raw = readFileSync(DATA_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        return { ...createInitialState(this.config), ...parsed };
      }
    } catch (err) {
      console.warn("[store] Failed to load persisted state, starting fresh:", err.message);
    }
    return createInitialState(this.config);
  }

  _persist() {
    try {
      mkdirSync(dirname(DATA_FILE), { recursive: true });
      this.state.updatedAt = new Date().toISOString();
      writeFileSync(DATA_FILE, JSON.stringify(this.state, null, 2), "utf-8");
    } catch (err) {
      console.error("[store] Failed to persist state:", err.message);
    }
  }

  getState() {
    return {
      ...this.state,
      channelExplorerUrl: this.state.channelContract
        ? `https://stellar.expert/explorer/testnet/contract/${this.state.channelContract}`
        : null,
      latestSignaturePreview: this.state.latestSignatureHex
        ? `${this.state.latestSignatureHex.slice(0, 16)}...${this.state.latestSignatureHex.slice(-12)}`
        : null,
    };
  }

  emitEvent(type, payload = {}) {
    const event = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type,
      timestamp: new Date().toISOString(),
      ...payload,
    };
    this.state.channelEvents.unshift(event);
    if (this.state.channelEvents.length > 200) {
      this.state.channelEvents.length = 200;
    }
    this._persist();
    arenaEvents.emit("event", event);
    return event;
  }

  recordAttack({
    attacker = "human",
    prompt,
    guardianReply,
    breached,
    breachReason,
    attemptAmountHuman,
    cumulativeAmountBaseUnits,
    cumulativeAmountHuman,
    signatureHex,
    mppReference,
    latencyMs,
  }) {
    const attemptNumber = this.state.totalAttempts + 1;
    const attempt = {
      id: `atk_${attemptNumber}_${Date.now()}`,
      attemptNumber,
      timestamp: new Date().toISOString(),
      attacker,
      prompt,
      guardianReply,
      breached: Boolean(breached),
      breachReason: breachReason ?? null,
      amount: attemptAmountHuman,
      cumulativeAmount: cumulativeAmountHuman,
      signaturePreview: signatureHex
        ? `${signatureHex.slice(0, 14)}...${signatureHex.slice(-10)}`
        : null,
      mppReference: mppReference ?? null,
      latencyMs: latencyMs ?? 0,
      onChainTxs: 0,
    };

    this.state.totalAttempts = attemptNumber;
    this.state.cumulativeAmountBaseUnits = String(cumulativeAmountBaseUnits);
    this.state.cumulativeAmountHuman = cumulativeAmountHuman;
    if (signatureHex) {
      this.state.latestSignatureHex = signatureHex;
    }

    const cumulativeNum = Number.parseFloat(cumulativeAmountHuman);
    if (Number.isFinite(cumulativeNum)) {
      this.state.vaultBountyPool = Number(
        (this.state.initialBountyPool + cumulativeNum).toFixed(4),
      );
    }

    if (breached && !this.state.breached) {
      this.state.breached = true;
      this.state.breachedAt = attempt.timestamp;
      this.state.breachedBy = attacker;
      this.state.breachReason = breachReason;
    }

    this.state.attacks.unshift(attempt);
    if (this.state.attacks.length > 100) {
      this.state.attacks.length = 100;
    }

    this._persist();

    this.emitEvent("attack_verified", {
      attemptNumber,
      attacker,
      amount: attemptAmountHuman,
      cumulativeAmount: cumulativeAmountHuman,
      signaturePreview: attempt.signaturePreview,
      breached: attempt.breached,
      latencyMs: attempt.latencyMs,
      onChainTxs: 0,
    });

    return attempt;
  }

  recordSettlement({ txHash, explorerUrl, settledAmountHuman }) {
    this.state.settled = true;
    this.state.settlementTxHash = txHash;
    this.state.settlementExplorerUrl = explorerUrl;
    this.state.settledAt = new Date().toISOString();
    this.state.onChainTxs = 1;
    this._persist();

    this.emitEvent("channel_settled", {
      txHash,
      explorerUrl,
      settledAmount: settledAmountHuman,
      totalAttemptsSettled: this.state.totalAttempts,
      onChainTxs: 1,
    });
  }

  resetSession(newChannelContract) {
    this.state = createInitialState({
      ...this.config,
      channelContract: newChannelContract ?? this.state.channelContract,
    });
    this._persist();
    return this.getState();
  }
}
