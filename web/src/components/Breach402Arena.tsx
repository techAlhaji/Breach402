"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  API_URL,
  fetchArenaState,
  fetchBotStatus,
  getEventsUrl,
  launchRedTeamBot,
  sendManualAttack,
  settleChannel,
} from "@/lib/api";
import type { ArenaState, BotStatus, ChannelFeedEvent } from "@/lib/types";
import { AlertIcon } from "./Icons";
import { TopTelemetryBar } from "./TopTelemetryBar";
import { VaultSidebar } from "./VaultSidebar";
import { AttackConsole, type ProtocolStage } from "./AttackConsole";
import { MppChannelFeed } from "./MppChannelFeed";

const INITIAL_BOT_STATUS: BotStatus = {
  running: false,
  startedAt: null,
  finishedAt: null,
  attemptsRun: 0,
  totalPlanned: 0,
  lastError: null,
};

const SSE_EVENT_TYPES = [
  "challenge_issued",
  "bot_started",
  "bot_challenge",
  "bot_signing",
  "bot_signed",
  "attack_verified",
  "bot_attempt_complete",
  "bot_finished",
  "bot_error",
  "channel_settled",
];

type MobileTab = "arena" | "vault" | "tape";

export function Breach402Arena() {
  const [state, setState] = useState<ArenaState | null>(null);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<ChannelFeedEvent[]>([]);
  const [botStatus, setBotStatus] = useState<BotStatus>(INITIAL_BOT_STATUS);
  const [sseConnected, setSseConnected] = useState(false);
  const [submittingManual, setSubmittingManual] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [settling, setSettling] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const [protocolStage, setProtocolStage] = useState<ProtocolStage>("idle");
  const [dialTick, setDialTick] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>("arena");

  const syncState = useCallback(async () => {
    try {
      const [nextState, nextBot] = await Promise.all([
        fetchArenaState(),
        fetchBotStatus().catch(() => INITIAL_BOT_STATUS),
      ]);
      setState(nextState);
      setEvents(nextState.channelEvents ?? []);
      setBotStatus(nextBot);
      setServerUnreachable(false);
      if (nextState.settled) {
        setProtocolStage("settled");
      }
    } catch {
      setServerUnreachable(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void syncState();

    const es = new EventSource(getEventsUrl());

    es.addEventListener("connected", () => {
      setSseConnected(true);
      setServerUnreachable(false);
    });

    const handleIncoming = (raw: MessageEvent) => {
      try {
        const parsed = JSON.parse(raw.data) as ChannelFeedEvent;
        setEvents((prev) => {
          if (prev.some((e) => e.id === parsed.id)) return prev;
          return [parsed, ...prev].slice(0, 150);
        });

        if (parsed.type === "bot_challenge" || parsed.type === "challenge_issued") {
          setProtocolStage("challenge");
        } else if (parsed.type === "bot_signing" || parsed.type === "bot_signed") {
          setProtocolStage("signing");
        } else if (parsed.type === "attack_verified") {
          setProtocolStage("verified");
          setDialTick((k) => k + 1);
          void syncState();
        } else if (parsed.type === "channel_settled") {
          setProtocolStage("settled");
          setDialTick((k) => k + 1);
          void syncState();
        } else if (parsed.type === "bot_started") {
          setBotStatus((prev) => ({
            ...prev,
            running: true,
            attemptsRun: 0,
            totalPlanned: parsed.totalPlanned ?? 10,
          }));
        } else if (parsed.type === "bot_attempt_complete") {
          setBotStatus((prev) => ({
            ...prev,
            running: true,
            attemptsRun: parsed.attemptIndex ?? prev.attemptsRun + 1,
          }));
          void syncState();
        } else if (parsed.type === "bot_finished" || parsed.type === "bot_error") {
          setBotStatus((prev) => ({ ...prev, running: false }));
          void syncState();
        }
      } catch {
        // Ignore malformed SSE frames
      }
    };

    for (const type of SSE_EVENT_TYPES) {
      es.addEventListener(type, handleIncoming);
    }

    es.onerror = () => {
      setSseConnected(false);
    };

    return () => {
      es.close();
    };
  }, [syncState]);

  const handleManualAttack = async (prompt: string) => {
    setErrorBanner(null);
    setSubmittingManual(true);
    setPendingPrompt(prompt);
    setProtocolStage("challenge");
    try {
      const res = await sendManualAttack(prompt);
      if (!res.ok) {
        const msg =
          (typeof res.data.error === "string" && res.data.error) ||
          `Attack request failed (${res.status})`;
        const details = typeof res.data.details === "string" ? `: ${res.data.details}` : "";
        setErrorBanner(`${msg}${details}`);
      }
      await syncState();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to reach Breach402 server.");
    } finally {
      setPendingPrompt(null);
      setSubmittingManual(false);
    }
  };

  const handleLaunchBot = async (options: { count: number; useGeminiDynamic: boolean }) => {
    setErrorBanner(null);
    setProtocolStage("challenge");
    setBotStatus({
      running: true,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      attemptsRun: 0,
      totalPlanned: options.count,
      lastError: null,
    });

    try {
      const res = await launchRedTeamBot({
        count: options.count,
        delayMs: 100,
        useGeminiDynamic: options.useGeminiDynamic,
      });
      if (!res.ok) {
        const msg =
          (typeof res.data.error === "string" && res.data.error) ||
          `Bot launch failed (${res.status})`;
        const details = typeof res.data.details === "string" ? `: ${res.data.details}` : "";
        setErrorBanner(`${msg}${details}`);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to launch red-team bot.");
    } finally {
      await syncState();
    }
  };

  const handleSettle = async () => {
    setErrorBanner(null);
    setSettling(true);
    try {
      const res = await settleChannel();
      if (!res.ok) {
        setErrorBanner(
          `${res.data.error || "Settlement failed"}${res.data.details ? `: ${res.data.details}` : ""}`,
        );
      }
      await syncState();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to trigger settlement.");
    } finally {
      setSettling(false);
    }
  };

  const isActive = botStatus.running || submittingManual || settling;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-[#0b0b0c] text-[#f2efe9]">
      <TopTelemetryBar state={state} loading={loading} sseConnected={sseConnected} />

      {/* Global Status Banner (only when unreachable) */}
      {serverUnreachable && (
        <div
          role="status"
          className="shrink-0 flex items-center gap-2.5 border-b border-[#ff5722]/30 bg-[#ff5722]/10 px-4 py-2 font-mono text-[11px] text-[#f2efe9]"
        >
          <AlertIcon className="h-3.5 w-3.5 text-[#ff5722] shrink-0" />
          <span className="truncate">
            Unable to reach Breach402 Server at {API_URL}. Render cold starts may take up to 30s.
          </span>
        </div>
      )}

      {/* Mobile (<768px): 3-Tab Switcher (Arena | Vault | Tape) */}
      <div className="md:hidden shrink-0 grid grid-cols-3 border-b border-[rgba(242,239,233,0.08)] bg-[#111113] font-mono text-[11px]">
        {(
          [
            { id: "arena", label: "Arena" },
            { id: "vault", label: "Vault" },
            { id: "tape", label: `Tape (${events.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`py-2.5 uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              mobileTab === tab.id
                ? "border-[#ff5722] text-[#f2efe9]"
                : "border-transparent text-[#66635d]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tablet / Small Laptop (768px-1279px): Toggle Right Pane between Arena & Tape while Vault Rail stays visible */}
      <div className="hidden md:flex xl:hidden shrink-0 border-b border-[rgba(242,239,233,0.08)] bg-[#111113] px-4 items-center justify-between font-mono text-[11px]">
        <span className="text-[10px] uppercase tracking-wider text-[#66635d]">
          Workspace View
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMobileTab("arena")}
            className={`px-3 py-2 uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              mobileTab !== "tape"
                ? "border-[#ff5722] text-[#f2efe9]"
                : "border-transparent text-[#66635d] hover:text-[#9e9b94]"
            }`}
          >
            Arena
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("tape")}
            className={`px-3 py-2 uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              mobileTab === "tape"
                ? "border-[#ff5722] text-[#f2efe9]"
                : "border-transparent text-[#66635d] hover:text-[#9e9b94]"
            }`}
          >
            Clearinghouse Tape ({events.length})
          </button>
        </div>
      </div>

      {/* Responsive Instrument Shell: 1-col (<md), 2-col (md..xl), 3-col (xl+) */}
      <main className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Rail: Vault Chamber & Settlement (always visible md+) */}
        <div
          className={`${
            mobileTab === "vault" ? "flex" : "hidden"
          } md:flex w-full md:w-[272px] xl:w-[288px] shrink-0 border-r border-[rgba(242,239,233,0.08)] flex-col min-h-0`}
        >
          <VaultSidebar
            state={state}
            botStatus={botStatus}
            loading={loading}
            active={isActive}
            tickKey={dialTick}
            settling={settling}
            onSettle={handleSettle}
          />
        </div>

        {/* Center Stage: Live Conversational Arena */}
        <div
          className={`${
            mobileTab === "arena" ? "flex" : "hidden"
          } ${mobileTab !== "tape" ? "md:flex" : "md:hidden"} xl:flex flex-1 flex-col min-w-0 min-h-0`}
        >
          <AttackConsole
            state={state}
            loading={loading}
            botStatus={botStatus}
            protocolStage={protocolStage}
            submittingManual={submittingManual}
            pendingPrompt={pendingPrompt}
            errorBanner={errorBanner}
            onManualAttack={handleManualAttack}
            onLaunchBot={handleLaunchBot}
          />
        </div>

        {/* Right Rail: Clearinghouse Protocol Tape (always visible xl+, tabbed <xl) */}
        <div
          className={`${
            mobileTab === "tape" ? "flex" : "hidden"
          } xl:flex w-full xl:w-[310px] shrink-0 xl:border-l border-[rgba(242,239,233,0.08)] flex-col min-h-0`}
        >
          <MppChannelFeed state={state} loading={loading} events={events} />
        </div>
      </main>

      {/* Slim Grounded Legal & Network Footer */}
      <footer className="min-h-8 shrink-0 border-t border-[rgba(242,239,233,0.08)] bg-[#0b0b0c] px-3 sm:px-4 py-1.5 flex items-center justify-between gap-3 font-mono text-[10px] text-[#66635d]">
        <span className="hidden sm:inline truncate">
          Stellar Testnet experimental MPP session channels. No real funds custodied.
        </span>
        <span className="sm:hidden">Stellar Testnet MPP</span>
        <div className="flex items-center gap-4 shrink-0">
          <Link href="/terms" className="hover:text-[#f2efe9] transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-[#f2efe9] transition-colors">
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  );
}
