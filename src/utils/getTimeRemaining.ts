import { getCountdown } from "./countdown";

export function getTimeRemaining(expiry?: string, nowMs?: number): string {
  return getCountdown(expiry, nowMs).formatted;
}
