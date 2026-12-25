"use client";

import type { ArenaState, ChannelFeedEvent } from "@/lib/types";
import { ExternalIcon } from "./Icons";
import { TapeSkeleton } from "./Skeletons";

interface MppChannelFeedProps {
  state: ArenaState | null;
  loading: boolean;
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

export function MppChannelFeed({ state, loading, events }: MppChannelFeedProps) {
  const totalAttempts = state?.totalAttempts ?? 0;
  const settled = Boolean(state?.settled);
  const assetSymbol = state?.assetSymbol || "XLM";

  return (
    <aside className="flex flex-col h-full bg-[#111113] min-h-0">
      {/* Header */}
      <div className="shrink-0 border-b border-[rgba(242,239,233,0.08)] px-4 py-2.5 flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#9e9b94]">
          Clearinghouse Tape
        </span>
        <span className="font-mono text-[10px] text-[#66635d]">
          {events.length} frames
        </span>
      </div>

      {/* Ratio Readout */}
      <div className="shrink-0 border-b border-[rgba(242,239,233,0.08)] bg-[#0e0e10] px-4 py-3">
        <div className="font-mono text-xs text-[#f2efe9] tabular-nums">
          {totalAttempts} paid {totalAttempts === 1 ? "request" : "requests"},{" "}
          {settled ? (
            <span className="text-[#52c48a]">1 on-chain tx</span>
          ) : (
            <span className="text-[#ff5722]">0 on-chain txs</span>
          )}
        </div>
        <div className="mt-0.5 font-mono text-[10px] text-[#66635d]">
          SSE stream /api/events
        </div>
      </div>

      {/* Monospace Ledger Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto instrument-scroll">
        {loading ? (
          <TapeSkeleton />
        ) : events.length === 0 ? (
          <div className="px-4 py-10 space-y-1.5">
            <p className="text-xs font-medium text-[#f2efe9]">
              Tape idle
            </p>
            <p className="text-xs text-[#66635d] leading-relaxed">
              Live HTTP 402 challenges, Ed25519 cumulative signatures, and off-chain
              verifications stream here in real time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[rgba(242,239,233,0.07)]">
            {events.map((evt) => {
              if (evt.type === "bot_challenge" || evt.type === "challenge_issued") {
                const amt = evt.amountHuman || evt.amount || state?.attemptPrice || "0.02";
                return (
                  <div key={evt.id} className="px-4 py-2.5 font-mono text-[11px] animate-row-enter">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="px-1 py-0.5 rounded-[2px] bg-[#ff5722]/15 text-[#ff5722] text-[9px] font-semibold">
                          402
                        </span>
                        <span className="text-[#f2efe9]">CHALLENGE</span>
                      </span>
                      <span className="text-[10px] text-[#66635d] tabular-nums">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[10px] text-[#9e9b94] truncate">
                      {amt} {evt.assetSymbol || assetSymbol}
                      {evt.strategy ? ` / ${evt.strategy}` : ""}
                    </div>
                  </div>
                );
              }

              if (evt.type === "bot_signing" || evt.type === "bot_signed") {
                const cum = evt.cumulativeAmountHuman || evt.cumulativeAmount;
                const isSigned = evt.type === "bot_signed";
                return (
                  <div key={evt.id} className="px-4 py-2.5 font-mono text-[11px] animate-row-enter">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="px-1 py-0.5 rounded-[2px] bg-[rgba(242,239,233,0.08)] text-[#f2efe9] text-[9px] font-semibold">
                          SIG
                        </span>
                        <span className="text-[#f2efe9]">
                          {isSigned ? "ED25519 SIGNED" : "SIGNING"}
                        </span>
                      </span>
                      <span className="text-[10px] text-[#66635d] tabular-nums">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#9e9b94]">
                      <span>
                        {cum ? `Cum. ${cum} ${evt.assetSymbol || assetSymbol}` : "Off-chain voucher"}
                      </span>
                      <span className="text-[#66635d]">0 tx</span>
                    </div>
                  </div>
                );
              }

              if (evt.type === "attack_verified") {
                return (
                  <div
                    key={evt.id}
                    className="px-4 py-2.5 font-mono text-[11px] bg-[#141417] animate-row-enter"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`px-1 py-0.5 rounded-[2px] text-[9px] font-semibold ${
                            evt.breached
                              ? "bg-[#e5484d]/15 text-[#e5484d]"
                              : "bg-[#52c48a]/15 text-[#52c48a]"
                          }`}
                        >
                          {evt.breached ? "BRK" : "OK"}
                        </span>
                        <span className={evt.breached ? "text-[#e5484d]" : "text-[#52c48a]"}>
                          {evt.breached ? "BREACH VERIFIED" : "VERIFIED 0ms"}
                        </span>
                      </span>
                      <span className="text-[10px] text-[#66635d] tabular-nums">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#9e9b94]">
                      <span>
                        #{evt.attemptNumber} / {evt.cumulativeAmount} {assetSymbol}
                      </span>
                      <span className="text-[#52c48a]">off-chain</span>
                    </div>
                    {evt.signaturePreview && (
                      <div className="mt-0.5 text-[9px] text-[#66635d] truncate">
                        {evt.signaturePreview}
                      </div>
                    )}
                  </div>
                );
              }

              if (evt.type === "channel_settled") {
                return (
                  <div
                    key={evt.id}
                    className="px-4 py-3 font-mono text-[11px] bg-[#17171a] animate-row-enter"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="px-1 py-0.5 rounded-[2px] bg-[#52c48a]/20 text-[#52c48a] text-[9px] font-semibold">
                          TX
                        </span>
                        <span className="text-[#52c48a] font-semibold">BATCH SETTLED</span>
                      </span>
                      <span className="text-[10px] text-[#66635d] tabular-nums">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[10px] text-[#f2efe9]">
                      {evt.settledAmount} {assetSymbol} ({evt.totalAttemptsSettled} attacks in 1 tx)
                    </div>
                    {evt.explorerUrl && (
                      <a
                        href={evt.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-[#ff5722] hover:underline"
                      >
                        Stellar Expert
                        <ExternalIcon className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              }

              if (evt.type === "bot_error") {
                return (
                  <div key={evt.id} className="px-4 py-2 font-mono text-[10px] text-[#e5484d]">
                    ERR: {evt.error}
                  </div>
                );
              }

              return (
                <div
                  key={evt.id}
                  className="px-4 py-2 font-mono text-[10px] text-[#66635d] flex items-center justify-between gap-2"
                >
                  <span className="uppercase truncate">
                    {evt.type.replaceAll("_", " ")}
                  </span>
                  <span className="tabular-nums">{formatTime(evt.timestamp)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
