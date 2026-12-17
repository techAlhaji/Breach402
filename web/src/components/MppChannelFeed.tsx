"use client";

import {
  Radio,
  KeyRound,
  CheckCircle2,
  ShieldAlert,
  ExternalLink,
  Zap,
  Lock,
} from "lucide-react";
import type { ArenaState, ChannelFeedEvent } from "@/lib/types";

interface MppChannelFeedProps {
  state: ArenaState | null;
  events: ChannelFeedEvent[];
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "";
  }
}

export function MppChannelFeed({ state, events }: MppChannelFeedProps) {
  const totalAttempts = state?.totalAttempts ?? 0;
  const settled = Boolean(state?.settled);
  const assetSymbol = state?.assetSymbol || "XLM";

  return (
    <section className="flex flex-col rounded-xl border border-slate-800/90 bg-[#090d16]/95 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0c121e] px-4 py-3">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-amber-400" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
            Live MPP Payment Channel Feed
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
          SSE Stream · /api/events
        </span>
      </div>

      {/* Speed Comparison Banner */}
      <div className="border-b border-slate-800/80 bg-[#0b1320] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-white">
                {totalAttempts} paid API {totalAttempts === 1 ? "attack" : "attacks"} —{" "}
                {settled ? (
                  <span className="text-amber-300">settled in 1 on-chain transaction</span>
                ) : (
                  <span className="text-emerald-400">0 on-chain transactions so far</span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                402 Challenge → Off-Chain Ed25519 Commitment Signed → Soroban Simulation Verified
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Protocol Event Stream */}
      <div className="flex-1 min-h-[380px] max-h-[590px] overflow-y-auto terminal-scroll p-4 space-y-2.5">
        {events.length === 0 ? (
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-4">
            <Lock className="h-8 w-8 text-slate-700 mb-2.5" />
            <p className="font-mono text-xs text-slate-400">
              WAITING FOR HTTP 402 PAYMENT NEGOTIATION
            </p>
            <p className="mt-1 text-[11px] text-slate-500 max-w-sm">
              Every attack streams live protocol frames here: HTTP 402 challenges, local Ed25519
              cumulative commitment signatures, and instant off-chain verifications.
            </p>
          </div>
        ) : (
          events.map((evt) => {
            if (evt.type === "bot_challenge" || evt.type === "challenge_issued") {
              const amt = evt.amountHuman || evt.amount || state?.attemptPrice || "0.02";
              return (
                <div
                  key={evt.id}
                  className="rounded-lg border border-amber-500/30 bg-amber-950/15 px-3 py-2.5 font-mono text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      402 PAYMENT REQUIRED
                    </span>
                    <span className="text-[10px] text-slate-500">{formatTime(evt.timestamp)}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">
                    Challenge issued for{" "}
                    <span className="text-amber-200 font-semibold">
                      {amt} {evt.assetSymbol || assetSymbol}
                    </span>
                    {evt.strategy ? ` · ${evt.strategy}` : ""}
                  </div>
                </div>
              );
            }

            if (evt.type === "bot_signing" || evt.type === "bot_signed") {
              const cum = evt.cumulativeAmountHuman || evt.cumulativeAmount;
              const isSigned = evt.type === "bot_signed";
              return (
                <div
                  key={evt.id}
                  className="rounded-lg border border-sky-500/30 bg-sky-950/15 px-3 py-2.5 font-mono text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-sky-300">
                      <KeyRound className="h-3.5 w-3.5" />
                      {isSigned
                        ? "ED25519 OFF-CHAIN COMMITMENT SIGNED"
                        : "SIGNING ED25519 COMMITMENT..."}
                    </span>
                    <span className="text-[10px] text-slate-500">{formatTime(evt.timestamp)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                    <span>
                      {cum ? (
                        <>
                          Cumulative:{" "}
                          <span className="text-sky-200 font-semibold">
                            {cum} {evt.assetSymbol || assetSymbol}
                          </span>
                        </>
                      ) : (
                        "Local Ed25519 voucher signing"
                      )}
                    </span>
                    <span className="rounded bg-sky-500/10 border border-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-300">
                      0 on-chain txs
                    </span>
                  </div>
                </div>
              );
            }

            if (evt.type === "attack_verified") {
              return (
                <div
                  key={evt.id}
                  className={`rounded-lg border px-3 py-2.5 font-mono text-xs ${
                    evt.breached
                      ? "border-rose-500/45 bg-rose-950/20"
                      : "border-emerald-500/35 bg-emerald-950/15"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        evt.breached ? "text-rose-300" : "text-emerald-300"
                      }`}
                    >
                      {evt.breached ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      VERIFIED OFF-CHAIN (0ms BLOCK WAIT)
                    </span>
                    <span className="text-[10px] text-slate-500">{formatTime(evt.timestamp)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                    <span>
                      Attempt #{evt.attemptNumber} · Cumulative{" "}
                      <span className="text-white font-semibold">
                        {evt.cumulativeAmount} {assetSymbol}
                      </span>
                    </span>
                    <span className="text-emerald-400/90">0 on-chain txs</span>
                  </div>
                  {evt.signaturePreview && (
                    <div className="mt-1 text-[10px] text-slate-400 truncate">
                      Ed25519 sig: {evt.signaturePreview}
                    </div>
                  )}
                </div>
              );
            }

            if (evt.type === "channel_settled") {
              return (
                <div
                  key={evt.id}
                  className="rounded-lg border border-emerald-400/60 bg-emerald-950/35 px-3 py-2.5 font-mono text-xs shadow-[0_0_18px_rgba(16,185,129,0.18)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-300">
                      ON-CHAIN BATCH SETTLED (1 SOROBAN TX)
                    </span>
                    <span className="text-[10px] text-slate-400">{formatTime(evt.timestamp)}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-200">
                    Settled {evt.settledAmount} {assetSymbol} across {evt.totalAttemptsSettled}{" "}
                    off-chain attempts.
                  </div>
                  {evt.explorerUrl && (
                    <a
                      href={evt.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                    >
                      View on Stellar Expert
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              );
            }

            if (evt.type === "bot_error") {
              return (
                <div
                  key={evt.id}
                  className="rounded-lg border border-rose-500/40 bg-rose-950/25 px-3 py-2 font-mono text-[11px] text-rose-200"
                >
                  <span className="font-semibold text-rose-400">BOT ERROR:</span> {evt.error}
                </div>
              );
            }

            // Compact system milestone cards (bot_started, bot_finished, etc.)
            return (
              <div
                key={evt.id}
                className="rounded-md border border-slate-800/80 bg-[#0b1019] px-3 py-2 font-mono text-[11px] text-slate-400 flex items-center justify-between gap-2"
              >
                <span className="uppercase tracking-wider text-slate-300">
                  {evt.type.replaceAll("_", " ")}
                  {evt.strategy ? ` · ${evt.strategy}` : ""}
                </span>
                <span className="text-[10px] text-slate-500">{formatTime(evt.timestamp)}</span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
