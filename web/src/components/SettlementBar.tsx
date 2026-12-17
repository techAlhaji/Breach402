"use client";

import { CheckCircle2, ExternalLink, Landmark, Loader2 } from "lucide-react";
import type { ArenaState } from "@/lib/types";

interface SettlementBarProps {
  state: ArenaState | null;
  settling: boolean;
  onSettle: () => Promise<void>;
}

export function SettlementBar({ state, settling, onSettle }: SettlementBarProps) {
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
      <footer className="rounded-xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/50 via-[#0a141c] to-emerald-950/40 p-4 shadow-[0_0_28px_rgba(16,185,129,0.16)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Verified On-Chain Batch Settlement Receipt
                </span>
                <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                  {totalAttempts} Off-Chain Attacks → 1 Soroban Tx
                </span>
              </div>
              <div className="mt-1 font-mono text-xs text-slate-200 break-all">
                Tx Hash: <span className="text-emerald-300">{state.settlementTxHash}</span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                Total Settled:{" "}
                <span className="text-white font-semibold">
                  {cumulative} {assetSymbol}
                </span>
                {state.settledAt ? ` · ${new Date(state.settledAt).toLocaleString()}` : ""}
              </div>
            </div>
          </div>

          <a
            href={txUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold px-4 py-2.5 transition-colors"
          >
            View on Stellar Expert
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </footer>
    );
  }

  return (
    <footer className="rounded-xl border border-slate-800/90 bg-[#090e18]/95 p-4 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
              Soroban Channel Batch Settlement
            </div>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              {totalAttempts > 0 ? (
                <>
                  Ready to close channel &amp; settle{" "}
                  <span className="text-amber-300 font-semibold">
                    {cumulative} {assetSymbol}
                  </span>{" "}
                  across{" "}
                  <span className="text-white font-semibold">{totalAttempts}</span> off-chain
                  commitments in{" "}
                  <span className="text-emerald-400 font-semibold">1 on-chain tx</span>.
                </>
              ) : (
                "Run at least one off-chain paid attack to accumulate a signed Ed25519 commitment for on-chain settlement."
              )}
            </p>
            {state?.latestSignaturePreview && (
              <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                Highest Commitment Signature: {state.latestSignaturePreview}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={!canSettle}
          onClick={onSettle}
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-mono text-xs font-bold px-5 py-3 transition-all shadow-[0_0_22px_rgba(245,158,11,0.25)] disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
        >
          {settling ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting close() to Soroban...
            </>
          ) : (
            <>
              <Landmark className="h-4 w-4" />
              Close Channel &amp; Batch-Settle On-Chain
            </>
          )}
        </button>
      </div>
    </footer>
  );
}
