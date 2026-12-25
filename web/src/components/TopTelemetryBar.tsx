"use client";

import { useState } from "react";
import Link from "next/link";
import type { ArenaState } from "@/lib/types";
import { CopiedIcon, CopyIcon, ExternalIcon, VaultMark } from "./Icons";
import { TelemetryStripSkeleton } from "./Skeletons";

interface TopTelemetryBarProps {
  state: ArenaState | null;
  loading: boolean;
  sseConnected: boolean;
}

function truncateAddress(addr: string) {
  if (addr.length <= 16) return addr;
  return `${addr.slice(0, 7)}...${addr.slice(-6)}`;
}

export function TopTelemetryBar({
  state,
  loading,
  sseConnected,
}: TopTelemetryBarProps) {
  const [copied, setCopied] = useState(false);

  const statusLabel = state?.settled
    ? "SETTLED"
    : state?.breached
      ? "BREACHED"
      : "LOCKED";

  const statusClasses =
    statusLabel === "BREACHED"
      ? "border-[#e05252]/50 bg-[#e05252]/10 text-[#f28b8b]"
      : statusLabel === "SETTLED"
        ? "border-[#e5a93c]/50 bg-[#e5a93c]/10 text-[#e5a93c]"
        : "border-[#2dd4bf]/40 bg-[#2dd4bf]/10 text-[#2dd4bf]";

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
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <header className="border-b border-[#23282e] bg-[#131619]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
        {/* Masthead Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 text-[#e6e8eb]">
              <span className="h-7 w-7 border border-[#323942] bg-[#0d0f11] rounded-[2px] flex items-center justify-center text-[#2dd4bf]">
                <VaultMark className="h-4 w-4" />
              </span>
              <span className="text-[15px] font-semibold tracking-tight">
                Breach<span className="font-mono text-[#2dd4bf]">402</span>
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-5 text-xs text-[#9ba3ae]"
            >
              <Link
                href="/"
                className="text-[#e6e8eb] font-medium hover:text-[#2dd4bf] transition-colors"
              >
                Arena
              </Link>
              <Link
                href="/terms"
                className="hover:text-[#e6e8eb] transition-colors"
              >
                Terms
              </Link>
              <Link
                href="/privacy"
                className="hover:text-[#e6e8eb] transition-colors"
              >
                Privacy
              </Link>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Network Tag */}
            <span className="hidden sm:inline-block border border-[#23282e] bg-[#0d0f11] px-2.5 py-1 rounded-[2px] font-mono text-[11px] text-[#9ba3ae]">
              Stellar Testnet / MPP Session
            </span>

            {/* Channel Contract Reference */}
            <div className="flex items-center gap-2 border border-[#23282e] bg-[#0d0f11] px-2.5 py-1 rounded-[2px] font-mono text-[11px]">
              <span className="text-[#6c7480] uppercase">Channel</span>
              {loading ? (
                <span className="skeleton-bar inline-block h-3 w-28 rounded-[2px]" />
              ) : channelId ? (
                <>
                  <a
                    href={explorerUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#e6e8eb] hover:text-[#2dd4bf] inline-flex items-center gap-1 transition-colors"
                    title={channelId}
                  >
                    {truncateAddress(channelId)}
                    <ExternalIcon className="h-3 w-3 text-[#6c7480]" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="p-0.5 text-[#6c7480] hover:text-[#e6e8eb] transition-colors cursor-pointer"
                    aria-label="Copy channel contract address"
                    title="Copy channel contract address"
                  >
                    {copied ? (
                      <CopiedIcon className="h-3.5 w-3.5 text-[#2dd4bf]" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                </>
              ) : (
                <span className="text-[#e5a93c]">Unconfigured</span>
              )}
            </div>

            {/* Stream Connection Status */}
            <div className="flex items-center gap-1.5 border border-[#23282e] bg-[#0d0f11] px-2.5 py-1 rounded-[2px] font-mono text-[11px]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  sseConnected ? "bg-[#2dd4bf]" : "bg-[#e5a93c]"
                }`}
              />
              <span className={sseConnected ? "text-[#e6e8eb]" : "text-[#e5a93c]"}>
                {sseConnected ? "LIVE" : "SYNCING"}
              </span>
            </div>
          </div>
        </div>

        {/* Hairline Metric Strip */}
        {loading ? (
          <TelemetryStripSkeleton />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-[#23282e]">
            {/* Metric 1: Vault Bounty Pool */}
            <div className="py-3.5 pr-4 border-b lg:border-b-0 border-r border-[#23282e] flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-[#6c7480]">
                  Vault Bounty Pool
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#e6e8eb] tabular-nums">
                  {(state?.vaultBountyPool ?? 100).toFixed(2)}{" "}
                  <span className="text-xs font-normal text-[#9ba3ae]">{assetSymbol}</span>
                </div>
              </div>
              <span
                className={`border px-2 py-0.5 rounded-[2px] font-mono text-[10px] font-semibold tracking-wider ${statusClasses}`}
              >
                {statusLabel}
              </span>
            </div>

            {/* Metric 2: Off-Chain Attempts */}
            <div className="py-3.5 px-4 border-b lg:border-b-0 lg:border-r border-[#23282e]">
              <div className="text-[11px] font-medium text-[#6c7480]">
                Off-Chain Attempts
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-lg font-semibold text-[#e6e8eb] tabular-nums">
                  {state?.totalAttempts ?? 0}
                </span>
                <span className="font-mono text-[11px] text-[#6c7480]">
                  {state?.attemptPrice ?? "0.02"} {assetSymbol} / prompt
                </span>
              </div>
            </div>

            {/* Metric 3: Cumulative Committed */}
            <div className="py-3.5 pr-4 lg:px-4 border-r border-[#23282e]">
              <div className="text-[11px] font-medium text-[#6c7480]">
                Cumulative Committed
              </div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#e5a93c] tabular-nums">
                {state?.cumulativeAmountHuman ?? "0.00"}{" "}
                <span className="text-xs font-normal text-[#9ba3ae]">{assetSymbol}</span>
              </div>
            </div>

            {/* Metric 4: On-Chain Transactions */}
            <div className="py-3.5 pl-4">
              <div className="text-[11px] font-medium text-[#6c7480]">
                On-Chain Transactions
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={`font-mono text-lg font-semibold tabular-nums ${
                    state?.settled ? "text-[#e5a93c]" : "text-[#2dd4bf]"
                  }`}
                >
                  {state?.settled ? 1 : 0}
                </span>
                <span className="font-mono text-[11px] text-[#6c7480]">
                  {state?.settled ? "Batch settled" : "0ms block wait"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
