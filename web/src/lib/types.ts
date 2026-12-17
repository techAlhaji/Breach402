export interface AttackRecord {
  id: string;
  attemptNumber: number;
  timestamp: string;
  attacker: string;
  prompt: string;
  guardianReply: string;
  breached: boolean;
  breachReason: string | null;
  amount: string;
  cumulativeAmount: string;
  signaturePreview: string | null;
  mppReference: string | null;
  latencyMs: number;
  onChainTxs: number;
}

export interface ChannelFeedEvent {
  id: string;
  type:
    | "challenge_issued"
    | "bot_started"
    | "bot_challenge"
    | "bot_signing"
    | "bot_signed"
    | "attack_verified"
    | "bot_attempt_complete"
    | "bot_finished"
    | "bot_error"
    | "channel_settled"
    | string;
  timestamp: string;
  attemptIndex?: number;
  attemptNumber?: number;
  totalPlanned?: number;
  strategy?: string;
  attacker?: string;
  channel?: string;
  amount?: string;
  amountHuman?: string;
  cumulativeAmount?: string;
  cumulativeAmountHuman?: string;
  assetSymbol?: string;
  signaturePreview?: string | null;
  breached?: boolean;
  latencyMs?: number;
  onChainTxs?: number;
  txHash?: string;
  explorerUrl?: string;
  settledAmount?: string;
  totalAttemptsSettled?: number;
  error?: string;
}

export interface ArenaState {
  arenaName: string;
  network: string;
  channelContract: string | null;
  channelExplorerUrl: string | null;
  assetSymbol: string;
  attemptPrice: string;
  initialBountyPool: number;
  vaultBountyPool: number;
  totalAttempts: number;
  onChainTxs: number;
  cumulativeAmountBaseUnits: string;
  cumulativeAmountHuman: string;
  latestSignaturePreview: string | null;
  breached: boolean;
  breachedAt: string | null;
  breachedBy: string | null;
  breachReason: string | null;
  settled: boolean;
  settlementTxHash: string | null;
  settlementExplorerUrl: string | null;
  settledAt: string | null;
  attacks: AttackRecord[];
  channelEvents: ChannelFeedEvent[];
  updatedAt: string;
  configured?: {
    mpp: boolean;
    gemini: boolean;
    settlement: boolean;
  };
}

export interface BotStatus {
  running: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  attemptsRun: number;
  totalPlanned: number;
  lastError: string | null;
}

export interface SettlementResponse {
  settled: boolean;
  alreadySettled?: boolean;
  txHash: string;
  explorerUrl: string;
  settledAmount: string;
  assetSymbol: string;
  totalAttemptsSettled: number;
  onChainTxs?: number;
  error?: string;
  details?: string;
}
