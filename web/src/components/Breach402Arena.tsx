"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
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
import { TopTelemetryBar } from "./TopTelemetryBar";
import { AttackConsole } from "./AttackConsole";
import { MppChannelFeed } from "./MppChannelFeed";
import { SettlementBar } from "./SettlementBar";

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

export function Breach402Arena() {
  const [state, setState] = useState<ArenaState | null>(null);
  const [events, setEvents] = useState<ChannelFeedEvent[]>([]);
  const [botStatus, setBotStatus] = useState<BotStatus>(INITIAL_BOT_STATUS);
  const [sseConnected, setSseConnected] = useState(false);
  const [submittingManual, setSubmittingManual] = useState(false);
  const [settling, setSettling] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [serverUnreachable, setServerUnreachable] = useState(false);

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
    } catch {
      setServerUnreachable(true);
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

        if (parsed.type === "bot_started") {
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
        } else if (
          parsed.type === "attack_verified" ||
          parsed.type === "channel_settled"
        ) {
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
    try {
      const res = await sendManualAttack(prompt);
      if (!res.ok) {
        const msg =
          (typeof res.data.error === "string" && res.data.error) ||
          `Attack request failed (${res.status})`;
        const details = typeof res.data.details === "string" ? ` — ${res.data.details}` : "";
        setErrorBanner(`${msg}${details}`);
      }
      await syncState();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to reach Breach402 server.");
    } finally {
      setSubmittingManual(false);
    }
  };

  const handleLaunchBot = async (options: { count: number; useGeminiDynamic: boolean }) => {
    setErrorBanner(null);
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
        const details = typeof res.data.details === "string" ? ` — ${res.data.details}` : "";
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
          `${res.data.error || "Settlement failed"}${res.data.details ? ` — ${res.data.details}` : ""}`,
        );
      }
      await syncState();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to trigger settlement.");
    } finally {
      setSettling(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopTelemetryBar state={state} sseConnected={sseConnected} />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Connection / Config Notice */}
        {serverUnreachable && (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-3 font-mono text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              Cannot reach Breach402 Arena Server at <strong>{API_URL}</strong>. Start it with{" "}
              <code className="rounded bg-slate-900 px-1.5 py-0.5">npm run dev</code> inside{" "}
              <code className="rounded bg-slate-900 px-1.5 py-0.5">/server</code>.
            </span>
          </div>
        )}

        {!serverUnreachable &&
          state?.configured &&
          (!state.configured.mpp || !state.configured.gemini) && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 font-mono text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                Setup checklist in <code className="rounded bg-slate-900 px-1.5 py-0.5">server/.env</code>:
                {!state.configured.mpp && " missing CHANNEL_CONTRACT / MPP keys"}
                {!state.configured.mpp && !state.configured.gemini && " ·"}
                {!state.configured.gemini && " missing GEMINI_API_KEY"}
              </span>
            </div>
          )}

        {/* Main Split-Screen Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <AttackConsole
              state={state}
              botStatus={botStatus}
              submittingManual={submittingManual}
              errorBanner={errorBanner}
              onManualAttack={handleManualAttack}
              onLaunchBot={handleLaunchBot}
            />
          </div>
          <div className="lg:col-span-5 flex flex-col">
            <MppChannelFeed state={state} events={events} />
          </div>
        </div>

        {/* Bottom Settlement Bar */}
        <SettlementBar state={state} settling={settling} onSettle={handleSettle} />
      </main>
    </div>
  );
}
