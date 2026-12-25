"use client";

import { useState } from "react";
import Link from "next/link";
import type { ArenaState } from "@/lib/types";
import { CopiedIcon, CopyIcon, ExternalIcon, VaultMark } from "./Icons";

interface TopTelemetryBarProps {
  state: ArenaState | null;
  loading: boolean;
  sseConnected: boolean;
}

function truncateAddress(addr: string) {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 5)}...${addr.slice(-4)}`;
}

export function TopTelemetryBar({
  state,
  loading,
  sseConnected,
}: TopTelemetryBarProps) {
  const [copied, setCopied] = useState(false);

  const channelId = state?.channelContract || null;
  const explorerUrl = channelId
    ? `https://stellar.expert/explorer/testnet/contract/${channelId}`
    : null;

  const handleCopy = async () => {
    if (!channelId) return;
    try {
      await navigator.clipboard.writeText(channelId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <header className="min-h-12 shrink-0 border-b border-[rgba(242,239,233,0.08)] bg-[#0b0b0c] px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Wordmark & Navigation */}
      <div className="flex items-center gap-4 sm:gap-6 min-w-0">
        <Link href="/" className="flex items-center gap-2 text-[#f2efe9] shrink-0">
          <span className="h-6 w-6 rounded-[2px] border border-[rgba(242,239,233,0.16)] bg-[#111113] flex items-center justify-center text-[#ff5722]">
            <VaultMark className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            BREACH<span className="font-mono text-[#ff5722]">402</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 text-xs text-[#9e9b94]"
        >
          <Link href="/" className="text-[#f2efe9] font-medium">
            Arena
          </Link>
          <Link href="/terms" className="hover:text-[#f2efe9] transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-[#f2efe9] transition-colors">
            Privacy
          </Link>
        </nav>
      </div>

      {/* Right: Channel Address + Stream Status */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden xl:inline-block font-mono text-[10px] uppercase tracking-wider text-[#66635d]">
          Stellar Testnet
        </span>

        <div className="flex items-center gap-1.5 border border-[rgba(242,239,233,0.1)] bg-[#111113] px-2 sm:px-2.5 py-1 rounded-[2px] font-mono text-[11px]">
          <span className="hidden sm:inline text-[#66635d] text-[10px] uppercase">
            Channel
          </span>
          {loading ? (
            <span className="skeleton-bar inline-block h-2.5 w-20 rounded-[2px]" />
          ) : channelId ? (
            <>
              <a
                href={explorerUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f2efe9] hover:text-[#ff5722] inline-flex items-center gap-1 transition-colors"
                title={channelId}
              >
                {truncateAddress(channelId)}
                <ExternalIcon className="h-3 w-3 text-[#66635d]" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="p-0.5 text-[#66635d] hover:text-[#f2efe9] transition-colors cursor-pointer"
                aria-label="Copy channel contract ID"
                title="Copy channel contract ID"
              >
                {copied ? (
                  <CopiedIcon className="h-3 w-3 text-[#52c48a]" />
                ) : (
                  <CopyIcon className="h-3 w-3" />
                )}
              </button>
            </>
          ) : (
            <span className="text-[#ff5722]">Unconfigured</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 border border-[rgba(242,239,233,0.1)] bg-[#111113] px-2 py-1 rounded-[2px] font-mono text-[10px]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              sseConnected ? "bg-[#52c48a]" : "bg-[#ff5722]"
            }`}
          />
          <span className="text-[#9e9b94]">{sseConnected ? "LIVE" : "SYNC"}</span>
        </div>
      </div>
    </header>
  );
}
