import { CalendarClock, Clock } from "lucide-react";
import { useNow } from "@/hooks/useNow";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { getCountdown } from "@/utils/countdown";
import { getNextDailyResetUtc, getNextWeeklyResetUtc } from "@/utils/utcResets";

interface ResetTimersProps {
  language: SupportedLanguage;
  compact?: boolean;
  className?: string;
}

/**
 * Displays compact client-side UTC countdowns to the next Warframe
 * Daily Reset (00:00 UTC) and Weekly Reset (Monday 00:00 UTC).
 */
export function ResetTimers({
  language,
  compact = false,
  className,
}: ResetTimersProps) {
  const now = useNow(1000);
  const copy = getUiCopy(language);

  const nextDaily = getNextDailyResetUtc(now);
  const nextWeekly = getNextWeeklyResetUtc(now);

  const dailyCountdown = getCountdown(nextDaily.toISOString(), now, {
    showSeconds: true,
    expiredLabel: copy.expired,
  });
  const weeklyCountdown = getCountdown(nextWeekly.toISOString(), now, {
    showSeconds: false,
    expiredLabel: copy.expired,
  });

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-[11px]",
        className,
      )}
      aria-label={copy.resets.ariaLabel}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-elevated/70 font-mono tabular-nums text-foreground",
          compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]",
        )}
        title="00:00 UTC"
      >
        <Clock className="size-3 shrink-0 text-cyan" aria-hidden="true" />
        <span className="font-sans text-muted-foreground">
          {copy.resets.daily}
        </span>
        <span className="font-semibold">{dailyCountdown.formatted}</span>
      </span>

      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-elevated/70 font-mono tabular-nums text-foreground",
          compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]",
        )}
        title={copy.resets.weeklyTooltip}
      >
        <CalendarClock
          className="size-3 shrink-0 text-gold"
          aria-hidden="true"
        />
        <span className="font-sans text-muted-foreground">
          {copy.resets.weekly}
        </span>
        <span className="font-semibold">{weeklyCountdown.formatted}</span>
      </span>
    </div>
  );
}
