import { Clock } from "lucide-react";
import { useNow } from "@/hooks/useNow";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { getCountdown } from "@/utils/countdown";
import type { CountdownUrgency } from "@/utils/countdown";

const URGENCY_STYLES: Record<CountdownUrgency, string> = {
  normal: "bg-muted/80 text-foreground border-border",
  soon: "bg-warning/15 text-warning border-warning/30",
  critical: "bg-danger/15 text-danger border-danger/35 font-semibold",
  expired: "bg-muted/50 text-muted-foreground border-border/60 line-through",
  unknown: "bg-muted/50 text-muted-foreground border-border/60",
};

interface CountdownProps {
  target?: string;
  prefix?: string;
  showIcon?: boolean;
  showSeconds?: boolean;
  language?: SupportedLanguage;
  size?: "sm" | "default";
  className?: string;
}

export function Countdown({
  target,
  prefix,
  showIcon = true,
  showSeconds = true,
  language = "pt",
  size = "default",
  className,
}: CountdownProps) {
  const now = useNow();
  const copy = getUiCopy(language);
  const info = getCountdown(target, now, {
    showSeconds,
    expiredLabel: copy.expired,
  });

  return (
    <time
      dateTime={target}
      aria-label={prefix ? `${prefix} ${info.formatted}` : info.formatted}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border font-mono tabular-nums transition-colors",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs",
        URGENCY_STYLES[info.urgency],
        className,
      )}
    >
      {showIcon && <Clock className="size-3 shrink-0 opacity-80" aria-hidden="true" />}
      {prefix && <span className="font-sans opacity-80">{prefix}</span>}
      <span>{info.formatted}</span>
    </time>
  );
}
