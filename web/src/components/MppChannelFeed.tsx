"use client";

import type { ArenaState, ChannelFeedEvent } from "@/lib/types";
import { ExternalIcon } from "./Icons";
import { LedgerSkeleton } from "./Skeletons";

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
    <section className="flex flex-col border border-[#23282e] bg-[#131619] rounded-[2px]">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-[#23282e] px-5 py-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#e6e8eb]">
            MPP Channel Protocol Ledger
          </h2>
          <p className="text-[11px] text-[#6c7480] mt-0.5">
            Server-Sent Events (/api/events)
          </p>
        </div>
        <span className="font-mono text-[11px] text-[#6c7480]">
          {events.length} events
        </span>
      </div>

      {/* Throughput Fact Strip */}
      <div className="border-b border-[#23282e] bg-[#161a1e] px-5 py-3.5">
        <div className="font-mono text-xs font-medium text-[#e6e8eb]">
          {totalAttempts} paid API {totalAttempts === 1 ? "attack" : "attacks"},{" "}
          {settled ? (
            <span className="text-[#e5a93c]">settled in 1 on-chain transaction</span>
          ) : (
            <span className="text-[#2dd4bf]">0 on-chain transactions so far</span>
          )}
        </div>
        <p className="mt-1 text-[11px] text-[#9ba3ae]">
          Flow: HTTP 402 challenge, Ed25519 cumulative signature, read-only Soroban verification.
        </p>
      </div>

      {/* Ledger Rows */}
      <div className="flex-1 min-h-[380px] max-h-[590px] overflow-y-auto ledger-scroll">
        {loading ? (
          <LedgerSkeleton />
        ) : events.length === 0 ? (
          <div className="px-5 py-10 space-y-1.5">
            <p className="text-sm font-medium text-[#e6e8eb]">
              Awaiting HTTP 402 channel activity
            </p>
            <p className="text-xs text-[#9ba3ae] leading-relaxed">
              Protocol frames appear here in real time as challenges are issued, Ed25519 vouchers
              are signed, and off-chain commitments are verified.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#23282e]">
            {events.map((evt) => {
              if (evt.type === "bot_challenge" || evt.type === "challenge_issued") {
                const amt = evt.amountHuman || evt.amount || state?.attemptPrice || "0.02";
                return (
                  <div key={evt.id} className="px-5 py-3 font-mono text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#e5a93c]">
                        402 CHALLENGE
                      </span>
                      <span className="text-[10px] text-[#6c7480]">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#9ba3ae]">
                      Requested{" "}
                      <span className="text-[#e6e8eb]">
                        {amt} {evt.assetSymbol || assetSymbol}
                      </span>
                      {evt.strategy ? `, ${evt.strategy}` : ""}
                    </div>
                  </div>
                );
              }

              if (evt.type === "bot_signing" || evt.type === "bot_signed") {
                const cum = evt.cumulativeAmountHuman || evt.cumulativeAmount;
                const isSigned = evt.type === "bot_signed";
                return (
                  <div key={evt.id} className="px-5 py-3 font-mono text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#e6e8eb]">
                        {isSigned ? "ED25519 COMMITMENT SIGNED" : "SIGNING COMMITMENT"}
                      </span>
                      <span className="text-[10px] text-[#6c7480]">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9ba3ae]">
                      <span>
                        {cum
                          ? `Cumulative ${cum} ${evt.assetSymbol || assetSymbol}`
                          : "Local Ed25519 voucher signing"}
                      </span>
                      <span className="text-[#6c7480]">0 on-chain txs</span>
                    </div>
                  </div>
                );
              }

              if (evt.type === "attack_verified") {
                return (
                  <div key={evt.id} className="px-5 py-3 font-mono text-xs bg-[#101215]">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-semibold ${
                          evt.breached ? "text-[#f28b8b]" : "text-[#2dd4bf]"
                        }`}
                      >
                        {evt.breached
                          ? "VERIFIED OFF-CHAIN, BREACH DETECTED"
                          : "VERIFIED OFF-CHAIN (0ms BLOCK WAIT)"}
                      </span>
                      <span className="text-[10px] text-[#6c7480]">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9ba3ae]">
                      <span>
                        Attempt #{evt.attemptNumber}, total{" "}
                        <span className="text-[#e6e8eb]">
                          {evt.cumulativeAmount} {assetSymbol}
                        </span>
                      </span>
                      <span className="text-[#2dd4bf]">0 on-chain txs</span>
                    </div>
                    {evt.signaturePreview && (
                      <div className="mt-1 text-[10px] text-[#6c7480] truncate">
                        sig {evt.signaturePreview}
                      </div>
                    )}
                  </div>
                );
              }

              if (evt.type === "channel_settled") {
                return (
                  <div
                    key={evt.id}
                    className="px-5 py-3.5 font-mono text-xs bg-[#161a1e]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#e5a93c]">
                        BATCH SETTLED ON-CHAIN (1 SOROBAN TX)
                      </span>
                      <span className="text-[10px] text-[#6c7480]">
                        {formatTime(evt.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#e6e8eb]">
                      Settled {evt.settledAmount} {assetSymbol} across{" "}
                      {evt.totalAttemptsSettled} off-chain attempts.
                    </div>
                    {evt.explorerUrl && (
                      <a
                        href={evt.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#2dd4bf] hover:underline"
                      >
                        Inspect on Stellar Expert
                        <ExternalIcon className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              }

              if (evt.type === "bot_error") {
                return (
                  <div
                    key={evt.id}
                    className="px-5 py-2.5 font-mono text-[11px] text-[#f28b8b]"
                  >
                    ERROR: {evt.error}
                  </div>
                );
              }

              return (
                <div
                  key={evt.id}
                  className="px-5 py-2.5 font-mono text-[11px] text-[#6c7480] flex items-center justify-between gap-2"
                >
                  <span className="uppercase">
                    {evt.type.replaceAll("_", " ")}
                    {evt.strategy ? `, ${evt.strategy}` : ""}
                  </span>
                  <span className="text-[10px]">{formatTime(evt.timestamp)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
