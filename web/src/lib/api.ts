import type { ArenaState, BotStatus, SettlementResponse } from "./types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:3001";

export function getEventsUrl(): string {
  return `${API_URL}/api/events`;
}

export async function fetchArenaState(): Promise<ArenaState> {
  const res = await fetch(`${API_URL}/api/state`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch arena state (${res.status})`);
  }
  return res.json();
}

export async function fetchBotStatus(): Promise<BotStatus> {
  const res = await fetch(`${API_URL}/api/demo/bot-status`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch bot status (${res.status})`);
  }
  return res.json();
}

export async function sendManualAttack(prompt: string): Promise<{
  ok: boolean;
  status: number;
  data: Record<string, unknown>;
}> {
  const res = await fetch(`${API_URL}/api/demo/manual-attack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, attacker: "human" }),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function launchRedTeamBot(options: {
  count?: number;
  delayMs?: number;
  useGeminiDynamic?: boolean;
}): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const res = await fetch(`${API_URL}/api/demo/run-bot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      count: options.count ?? 10,
      delayMs: options.delayMs ?? 100,
      useGeminiDynamic: Boolean(options.useGeminiDynamic),
    }),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function settleChannel(): Promise<{
  ok: boolean;
  status: number;
  data: SettlementResponse;
}> {
  const res = await fetch(`${API_URL}/api/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  const data = (await res.json().catch(() => ({}))) as SettlementResponse;
  return { ok: res.ok, status: res.status, data };
}
