"use client";

import type { ArenaState } from "@/lib/types";
import { ExternalIcon, SettleIcon, SpinnerIcon } from "./Icons";
import { SettlementSkeleton } from "./Skeletons";

interface SettlementBarProps {
  state: ArenaState | null;
  loading: boolean;
  settling: boolean;
  onSettle: () => Promise<void>;
}

export function SettlementBar({
  state,
  loading,
  settling,
  onSettle,
}: SettlementBarProps) {
  if (loading) {
    return <SettlementSkeleton />;
  }

  const assetSymbol = state?.assetSymbol || "XLM";
  const totalAttempts = state?.totalAttempts ?? 0;
  const cumulative = state?.cumulativeAmountHuman ?? "0.00";
  const settled = Boolean(state?.settled && state?.settlementTxHash);
  const canSettle = !settled && !settling && totalAttempts > 0;

  if (settled && state?.settlementTxHash) {
    const txUrl =
      state.settlementExplorerUrl ||
      `https://stellar.expert/explorer/testnet/tx/${state.settlementTxHash}`;

    return (
      <section
        aria-label="Settlement receipt"
        className="border border-[#2dd4bf]/40 bg-[#131619] px-5 py-4 rounded-[2px]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2dd4bf]">
                Verified On-Chain Batch Settlement
              </span>
              <span className="border border-[#23282e] bg-[#0d0f11] px-2 py-0.5 rounded-[2px] font-mono text-[10px] text-[#9ba3ae]">
                {totalAttempts} off-chain attempts settled in 1 Soroban tx
              </span>
            </div>
            <div className="font-mono text-xs text-[#e6e8eb] break-all">
              Tx Hash: <span className="text-[#2dd4bf]">{state.settlementTxHash}</span>
            </div>
            <div className="font-mono text-[11px] text-[#9ba3ae]">
              Total Settled: {cumulative} {assetSymbol}
              {state.settledAt
                ? `, confirmed ${new Date(state.settledAt).toLocaleString()}`
                : ""}
            </div>
          </div>

          <a
            href={txUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#14b8a6] hover:bg-[#2dd4bf] text-[#081312] font-semibold text-xs px-4 py-2.5 transition-colors"
          >
            View on Stellar Expert
            <ExternalIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Channel settlement"
      className="border border-[#23282e] bg-[#131619] px-5 py-4 rounded-[2px]"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#e6e8eb]">
            Soroban Channel Batch Settlement
          </div>
          <p className="text-xs text-[#9ba3ae]">
            {totalAttempts > 0 ? (
              <>
                Ready to submit <code className="font-mono text-[#e6e8eb]">close()</code> for{" "}
                <span className="font-mono text-[#e5a93c] font-medium">
                  {cumulative} {assetSymbol}
                </span>{" "}
                across{" "}
                <span className="font-mono text-[#e6e8eb]">{totalAttempts}</span> off-chain
                commitments in a single on-chain transaction.
              </>
            ) : (
              "Run at least one off-chain prompt attack to accumulate a signed Ed25519 commitment for on-chain settlement."
            )}
          </p>
          {state?.latestSignaturePreview && (
            <p className="font-mono text-[11px] text-[#6c7480]">
              Latest Ed25519 signature: {state.latestSignaturePreview}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={!canSettle}
          onClick={onSettle}
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#e5a93c] hover:bg-[#efc062] disabled:bg-[#23282e] disabled:text-[#6c7480] text-[#141008] font-semibold text-xs px-5 py-2.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {settling ? (
            <>
              <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
              Submitting close() to Soroban...
            </>
          ) : (
            <>
              <SettleIcon className="h-3.5 w-3.5" />
              Close Channel &amp; Settle On-Chain
            </>
          )}
        </button>
      </div>
    </section>
  );
}
