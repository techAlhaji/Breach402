"use client";

import { useState } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  Activity,
  Zap,
  Layers,
} from "lucide-react";
import type { ArenaState } from "@/lib/types";

interface TopTelemetryBarProps {
  state: ArenaState | null;
  sseConnected: boolean;
}

function truncateAddress(addr: string) {
  if (addr.length <= 16) return addr;
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
}

export function TopTelemetryBar({ state, sseConnected }: TopTelemetryBarProps) {
  const [copied, setCopied] = useState(false);

  const statusLabel = state?.settled
    ? "SETTLED"
    : state?.breached
      ? "BREACHED"
      : "LOCKED";

  const statusStyles =
    statusLabel === "BREACHED"
      ? "bg-rose-500/15 text-rose-400 border-rose-500/40 shadow-[0_0_16px_rgba(244,63,94,0.2)]"
      : statusLabel === "SETTLED"
        ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
        : "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-[0_0_16px_rgba(16,185,129,0.15)]";

  const StatusIcon =
    statusLabel === "BREACHED"
      ? ShieldAlert
      : statusLabel === "SETTLED"
        ? ShieldCheck
        : Shield;

  const assetSymbol = state?.assetSymbol || "XLM";
  const channelId = state?.channelContract || null;
  const explorerUrl = channelId
    ? `https://stellar.expert/explorer/testnet/contract/${channelId}`
    : null;

  const handleCopy = async () => {
    if (!channelId) return;
    try {
      await navigator.clipboard.writeText(channelId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  return (
    <header className="border-b border-slate-800/90 bg-[#080c13]/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5">
        {/* Top Row: Brand + Channel Contract + Live SSE */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/70">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.2)]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  BREACH<span className="text-emerald-400">402</span>
                </h1>
                <span className="hidden sm:inline-flex items-center rounded border border-slate-700/80 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  Stellar Testnet · MPP Session Mode
                </span>
              </div>
              <p className="text-xs text-slate-400">
                High-Frequency AI Vault Arena · Off-Chain Ed25519 Payment Channels
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Channel Contract Chip */}
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0c111b] px-3 py-1.5 font-mono text-xs">
              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                Channel
              </span>
              {channelId ? (
                <>
                  <a
                    href={explorerUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 hover:text-emerald-200 underline decoration-emerald-500/40 underline-offset-2 inline-flex items-center gap-1 transition-colors"
                    title={channelId}
                  >
                    {truncateAddress(channelId)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="ml-1 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                    title="Copy Channel Contract ID"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </>
              ) : (
                <span className="text-amber-400">Not Deployed Yet</span>
              )}
            </div>

            {/* Live SSE Indicator */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0c111b] px-2.5 py-1.5 font-mono text-[11px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  sseConnected
                    ? "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse"
                    : "bg-amber-400"
                }`}
              />
              <span className={sseConnected ? "text-emerald-300" : "text-amber-300"}>
                {sseConnected ? "SSE LIVE" : "SYNCING"}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Row: 4 Telemetry Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
          {/* Vault Bounty Pool + Status */}
          <div className="rounded-lg border border-slate-800/90 bg-[#0b1019] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Vault Bounty Pool
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-white tabular-nums">
                {(state?.vaultBountyPool ?? 100).toFixed(2)}{" "}
                <span className="text-xs font-medium text-emerald-400">{assetSymbol}</span>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider ${statusStyles}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {statusLabel}
            </span>
          </div>

          {/* Off-Chain Attacks Counter */}
          <div className="rounded-lg border border-slate-800/90 bg-[#0b1019] px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Off-Chain Attacks
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-white tabular-nums">
                {state?.totalAttempts ?? 0}
                <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                  @ {state?.attemptPrice ?? "0.02"} {assetSymbol}
                </span>
              </div>
            </div>
            <Activity className="h-5 w-5 text-sky-400/80" />
          </div>

          {/* Cumulative Committed */}
          <div className="rounded-lg border border-slate-800/90 bg-[#0b1019] px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Cumulative Committed
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-amber-300 tabular-nums">
                {state?.cumulativeAmountHuman ?? "0.00"}{" "}
                <span className="text-xs font-medium text-amber-400/80">{assetSymbol}</span>
              </div>
            </div>
            <Zap className="h-5 w-5 text-amber-400/80" />
          </div>

          {/* On-Chain Txs Used */}
          <div className="rounded-lg border border-slate-800/90 bg-[#0b1019] px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                On-Chain Txs Used
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span
                  className={`font-mono text-xl font-bold tabular-nums ${
                    state?.settled ? "text-amber-300" : "text-emerald-400"
                  }`}
                >
                  {state?.settled ? 1 : 0}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {state?.settled ? "Batch Settled" : "Zero Block Wait"}
                </span>
              </div>
            </div>
            <Layers
              className={`h-5 w-5 ${
                state?.settled ? "text-amber-400/80" : "text-emerald-400/80"
              }`}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
