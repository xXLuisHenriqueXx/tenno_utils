import type { SupportedLanguage } from "@/lib/api/config";
import { isValidIsoTimestamp } from "@/lib/api/schemas";

export type CountdownUrgency = "normal" | "soon" | "critical" | "expired" | "unknown";

export interface CountdownInfo {
  isValid: boolean;
  isExpired: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  urgency: CountdownUrgency;
  formatted: string;
}

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

export function getCountdown(
  targetIso?: string,
  nowMs = Date.now(),
  options?: { showSeconds?: boolean; expiredLabel?: string; unknownLabel?: string },
): CountdownInfo {
  const showSeconds = options?.showSeconds ?? true;
  const expiredLabel = options?.expiredLabel ?? "Expired";
  const unknownLabel = options?.unknownLabel ?? "—";

  if (!targetIso || !isValidIsoTimestamp(targetIso)) {
    return {
      isValid: false,
      isExpired: false,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      urgency: "unknown",
      formatted: unknownLabel,
    };
  }

  const totalMs = new Date(targetIso).getTime() - nowMs;

  if (totalMs <= 0) {
    return {
      isValid: true,
      isExpired: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      urgency: "expired",
      formatted: expiredLabel,
    };
  }

  const days = Math.floor(totalMs / DAY_MS);
  const hours = Math.floor((totalMs % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((totalMs % HOUR_MS) / MINUTE_MS);
  const seconds = Math.floor((totalMs % MINUTE_MS) / 1000);

  let urgency: CountdownUrgency = "normal";
  if (totalMs <= 10 * MINUTE_MS) {
    urgency = "critical";
  } else if (totalMs <= 30 * MINUTE_MS) {
    urgency = "soon";
  }

  let formatted: string;
  if (days > 0) {
    formatted = `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    formatted = showSeconds
      ? `${hours}h ${minutes}m ${seconds}s`
      : `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    formatted = showSeconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
  } else {
    formatted = `${seconds}s`;
  }

  return {
    isValid: true,
    isExpired: false,
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    urgency,
    formatted,
  };
}

export function formatRelativeAge(
  updatedAtMs: number,
  nowMs: number,
  language: SupportedLanguage = "pt",
): string {
  if (!updatedAtMs || updatedAtMs <= 0) {
    return language === "pt" ? "Aguardando dados..." : "Waiting for data...";
  }

  const elapsedSec = Math.max(0, Math.floor((nowMs - updatedAtMs) / 1000));

  if (elapsedSec < 5) {
    return language === "pt" ? "Atualizado agora" : "Updated just now";
  }

  if (elapsedSec < 60) {
    return language === "pt"
      ? `Atualizado há ${elapsedSec}s`
      : `Updated ${elapsedSec}s ago`;
  }

  const minutes = Math.floor(elapsedSec / 60);
  if (minutes < 60) {
    return language === "pt"
      ? `Atualizado há ${minutes}m`
      : `Updated ${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  return language === "pt"
    ? `Atualizado há ${hours}h`
    : `Updated ${hours}h ago`;
}
