import { useNow } from "@/hooks/useNow";
import { isValidIsoTimestamp } from "@/lib/api/schemas";
import { cn } from "@/lib/utils";

export type OpenWorldCycleId =
  | "cetus"
  | "vallis"
  | "cambion"
  | "duviri"
  | "zariman"
  | "earth";

const MINUTE_MS = 60_000;

export function getFallbackCycleDurationMs(
  cycleId: OpenWorldCycleId,
  state?: string,
): number {
  const lower = (state ?? "").toLowerCase();
  switch (cycleId) {
    case "cetus":
      return lower === "night" ? 50 * MINUTE_MS : 100 * MINUTE_MS;
    case "vallis":
      return lower === "warm" ? 400_000 : 20 * MINUTE_MS;
    case "cambion":
      return lower === "vome" ? 50 * MINUTE_MS : 100 * MINUTE_MS;
    case "duviri":
      return 120 * MINUTE_MS;
    case "zariman":
      return 150 * MINUTE_MS;
    case "earth":
      return 240 * MINUTE_MS;
  }
}

export function computeCycleRemainingPercent(params: {
  cycleId: OpenWorldCycleId;
  state?: string;
  activation?: string;
  expiry?: string;
  nowMs?: number;
}): number | null {
  const { cycleId, state, activation, expiry, nowMs = Date.now() } = params;
  if (!expiry || !isValidIsoTimestamp(expiry)) return null;

  const expiryMs = new Date(expiry).getTime();
  const remainingMs = Math.max(0, expiryMs - nowMs);

  let totalMs: number;
  if (activation && isValidIsoTimestamp(activation)) {
    const activationMs = new Date(activation).getTime();
    const diff = expiryMs - activationMs;
    totalMs = diff > 0 ? diff : getFallbackCycleDurationMs(cycleId, state);
  } else {
    totalMs = getFallbackCycleDurationMs(cycleId, state);
  }

  if (totalMs <= 0) return 0;
  return Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
}

function getBarColorClass(tone: string, percent: number): string {
  if (percent <= 15) return "bg-danger";
  if (tone === "day" || tone === "warm") return "bg-gold";
  if (tone === "cold" || tone === "night") return "bg-cyan";
  return "bg-primary";
}

interface CycleProgressBarProps {
  cycleId: OpenWorldCycleId;
  state?: string;
  activation?: string;
  expiry?: string;
  tone?: "day" | "night" | "warm" | "cold" | "info";
  className?: string;
}

/**
 * Thin peripheral-reading progress bar displaying remaining time in an
 * open-world cycle, powered locally by `useNow(1000)`.
 */
export function CycleProgressBar({
  cycleId,
  state,
  activation,
  expiry,
  tone = "info",
  className,
}: CycleProgressBarProps) {
  const now = useNow(1000);
  const percent = computeCycleRemainingPercent({
    cycleId,
    state,
    activation,
    expiry,
    nowMs: now,
  });

  if (percent === null) return null;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn(
        "h-1 w-full overflow-hidden rounded-full bg-muted/80",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-linear",
          getBarColorClass(tone, percent),
        )}
        style={{ width: `${percent.toFixed(1)}%` }}
      />
    </div>
  );
}
