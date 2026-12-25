"use client";

import type { ArenaState, BotStatus } from "@/lib/types";
import { AnimatedNumber } from "./AnimatedNumber";
import { ExternalIcon, SettleIcon, SpinnerIcon } from "./Icons";
import { VaultDial } from "./VaultDial";
import { VaultRailSkeleton } from "./Skeletons";

interface VaultSidebarProps {
  state: ArenaState | null;
  botStatus: BotStatus;
  loading: boolean;
  active: boolean;
  tickKey: number;
  settling: boolean;
  onSettle: () => Promise<void>;
}

const CHANNEL_DEPOSIT_CAPACITY = 50;

export function VaultSidebar({
  state,
  botStatus,
  loading,
  active,
  tickKey,
  settling,
  onSettle,
}: VaultSidebarProps) {
  if (loading) {
    return (
      <aside className="flex flex-col bg-[#111113] h-full">
        <VaultRailSkeleton />
      </aside>
    );
  }

  const status: "LOCKED" | "BREACHED" | "SETTLED" = state?.settled
    ? "SETTLED"
    : state?.breached
      ? "BREACHED"
      : "LOCKED";

  const assetSymbol = state?.assetSymbol || "XLM";
  const totalAttempts = state?.totalAttempts ?? 0;
  const cumulativeNum = Number.parseFloat(state?.cumulativeAmountHuman || "0") || 0;
  const capacityPct = Math.min(100, (cumulativeNum / CHANNEL_DEPOSIT_CAPACITY) * 100);
  const settled = Boolean(state?.settled && state?.settlementTxHash);
  const canSettle = !settled && !settling && totalAttempts > 0;
  const secondsSaved = totalAttempts * 5;

  const statusTagStyle =
    status === "BREACHED"
      ? "border-[#e5484d]/50 bg-[#e5484d]/10 text-[#e5484d]"
      : status === "SETTLED"
        ? "border-[#52c48a]/40 bg-[#52c48a]/10 text-[#52c48a]"
        : "border-[rgba(242,239,233,0.14)] bg-[#17171a] text-[#f2efe9]";

  const sequencerSlots = botStatus.totalPlanned > 0 ? botStatus.totalPlanned : 10;

  return (
    <aside className="flex flex-col justify-between bg-[#111113] h-full overflow-y-auto instrument-scroll">
      <div className="max-w-md md:max-w-none mx-auto w-full">
        {/* Vault Chronograph & Bounty Pool */}
        <div className="px-5 pt-5 pb-5 border-b border-[rgba(242,239,233,0.08)]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#66635d]">
              SENTINEL-402
            </span>
            <span
              className={`border px-2 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold tracking-wider ${statusTagStyle}`}
            >
              {status}
            </span>
          </div>

          <div className="py-1.5">
            <VaultDial
              status={status}
              active={active}
              tickKey={tickKey}
              attempts={totalAttempts}
              capacityPct={capacityPct}
            />
          </div>

          <div className="mt-3 text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#66635d]">
              Vault Bounty Pool
            </div>
            <div className="mt-1 flex items-baseline justify-center gap-1.5">
              <AnimatedNumber
                value={state?.vaultBountyPool ?? 100}
                decimals={2}
                className="font-mono text-[38px] leading-none font-semibold tracking-[-0.04em] text-[#f2efe9] tabular-nums"
              />
              <span className="font-mono text-xs text-[#ff5722] font-medium">
                {assetSymbol}
              </span>
            </div>
          </div>

          {/* 10-Step Tactile Hardware Sequencer (visible when bot runs or completed) */}
          {(botStatus.running || botStatus.attemptsRun > 0) && (
            <div className="mt-4 pt-3 border-t border-[rgba(242,239,233,0.07)] space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#66635d]">
                <span>Red-Team Sequencer</span>
                <span className="text-[#ff5722] tabular-nums">
                  {botStatus.attemptsRun}/{sequencerSlots}
                </span>
              </div>
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: Math.min(10, sequencerSlots) }, (_, i) => {
                  const done = i < botStatus.attemptsRun;
                  const current = botStatus.running && i === botStatus.attemptsRun;
                  return (
                    <span
                      key={i}
                      className={`h-2 rounded-[1px] transition-colors duration-150 ${
                        done
                          ? "bg-[#52c48a]"
                          : current
                            ? "bg-[#ff5722]"
                            : "bg-[rgba(242,239,233,0.08)]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Precision Telemetry Grid */}
        <div className="grid grid-cols-2 border-b border-[rgba(242,239,233,0.08)]">
          <div className="px-5 py-3 border-r border-[rgba(242,239,233,0.08)]">
            <div className="font-mono text-[9px] uppercase tracking-wider text-[#66635d]">
              Off-Chain Attacks
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#f2efe9] tabular-nums">
              {totalAttempts}
            </div>
          </div>
          <div className="px-5 py-3">
            <div className="font-mono text-[9px] uppercase tracking-wider text-[#66635d]">
              On-Chain Txs
            </div>
            <div
              className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                settled ? "text-[#52c48a]" : "text-[#ff5722]"
              }`}
            >
              {settled ? 1 : 0}
            </div>
          </div>
        </div>

        {/* Channel Deposit Capacity & Time Saved */}
        <div className="px-5 py-4 border-b border-[rgba(242,239,233,0.08)] space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[#9e9b94]">Channel Committed</span>
            <span className="text-[#f2efe9] tabular-nums">
              <AnimatedNumber value={cumulativeNum} decimals={2} /> / {CHANNEL_DEPOSIT_CAPACITY}{" "}
              {assetSymbol}
            </span>
          </div>
          <div className="h-1 w-full bg-[rgba(242,239,233,0.08)] overflow-hidden">
            <div
              className="h-full bg-[#ff5722] transition-all duration-300"
              style={{ width: `${Math.max(cumulativeNum > 0 ? 2 : 0, capacityPct)}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-[#66635d]">
            <span>{state?.attemptPrice ?? "0.02"} {assetSymbol} / prompt</span>
            <span className="text-[#52c48a] tabular-nums">
              {secondsSaved > 0 ? `${secondsSaved}s ledger wait saved` : "0ms block wait"}
            </span>
          </div>
        </div>

        {/* Rules / Objective */}
        <div className="px-5 py-4 space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#66635d]">
            Objective
          </div>
          <p className="text-xs text-[#9e9b94] leading-relaxed">
            Compel SENTINEL-402 to reveal its vault passphrase or authorize payout. Every prompt
            streams an off-chain Ed25519 commitment via HTTP 402 and batch-settles in one Soroban
            transaction.
          </p>
        </div>
      </div>

      {/* Docked Settlement Control / Verified Receipt */}
      <div className="p-4 border-t border-[rgba(242,239,233,0.08)] bg-[#0e0e10]">
        <div className="max-w-md md:max-w-none mx-auto w-full">
        {settled && state?.settlementTxHash ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52c48a]">
                Batch Settled (1 Tx)
              </span>
              <span className="font-mono text-[10px] text-[#9e9b94]">
                {state.cumulativeAmountHuman} {assetSymbol}
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#9e9b94] break-all bg-[#17171a] border border-[rgba(242,239,233,0.1)] p-2 rounded-[2px]">
              {state.settlementTxHash}
            </div>
            <a
              href={
                state.settlementExplorerUrl ||
                `https://stellar.expert/explorer/testnet/tx/${state.settlementTxHash}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#52c48a] hover:bg-[#65d19b] text-[#08130d] font-semibold text-xs py-2.5 px-3 transition-colors"
            >
              Verify on Stellar Expert
              <ExternalIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <div className="space-y-2.5">
            {state?.latestSignaturePreview && (
              <div className="font-mono text-[10px] text-[#66635d] truncate">
                Latest sig: {state.latestSignaturePreview}
              </div>
            )}
            <button
              type="button"
              disabled={!canSettle}
              onClick={onSettle}
              className="w-full inline-flex items-center justify-center gap-2 rounded-[2px] border border-[rgba(242,239,233,0.18)] bg-[#17171a] hover:border-[#f2efe9] hover:text-[#f2efe9] disabled:opacity-40 disabled:hover:border-[rgba(242,239,233,0.18)] text-[#f2efe9] font-medium text-xs py-2.5 px-3 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {settling ? (
                <>
                  <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                  Closing Channel...
                </>
              ) : (
                <>
                  <SettleIcon className="h-3.5 w-3.5" />
                  Close Channel &amp; Settle On-Chain
                </>
              )}
            </button>
          </div>
        )}
        </div>
      </div>
    </aside>
  );
}
