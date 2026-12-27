import { Coins } from "lucide-react";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { Reward } from "@/lib/api/schemas";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ItemRowProps {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  compact?: boolean;
  highlighted?: boolean;
  className?: string;
}

export function ItemRow({
  leading,
  title,
  subtitle,
  meta,
  trailing,
  compact = false,
  highlighted = false,
  className,
}: ItemRowProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border border-transparent bg-surface-elevated/50 transition-colors duration-150 hover:bg-surface-elevated/85",
        compact ? "px-2.5 py-2" : "px-3 py-2.5",
        highlighted && "border-gold/40 bg-gold/8 hover:bg-gold/12",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {leading && <div className="shrink-0 pt-0.5">{leading}</div>}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="truncate text-sm font-medium text-foreground">
            {title}
          </div>
          {subtitle && (
            <div className="truncate text-xs text-muted-foreground">
              {subtitle}
            </div>
          )}
          {meta && <div className="flex flex-wrap items-center gap-1.5 pt-0.5">{meta}</div>}
        </div>
      </div>

      {trailing && (
        <div className="flex shrink-0 flex-col items-end gap-1">{trailing}</div>
      )}
    </div>
  );
}

interface RewardListProps {
  reward?: Reward | null;
  language?: SupportedLanguage;
  className?: string;
}

export function RewardList({
  reward,
  language = "pt",
  className,
}: RewardListProps) {
  const copy = getUiCopy(language);
  if (!reward) return null;

  const hasCounted = reward.countedItems.length > 0;
  const hasItems = reward.items.length > 0;
  const hasCredits = typeof reward.credits === "number" && reward.credits > 0;
  const hasAsString =
    Boolean(reward.asString) && !hasCounted && !hasItems && !hasCredits;

  if (!hasCounted && !hasItems && !hasCredits && !hasAsString) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {reward.countedItems.map((item) => (
        <Badge key={`${item.uniqueName ?? item.type}-${item.count}`} variant="gold">
          {item.count > 1 ? `${item.count}× ` : ""}
          {item.type}
        </Badge>
      ))}
      {reward.items
        .filter(
          (item) =>
            !reward.countedItems.some(
              (c) => c.type.toLowerCase() === item.toLowerCase(),
            ),
        )
        .map((item) => (
          <Badge key={item} variant="highlight">
            {item}
          </Badge>
        ))}
      {hasCredits && (
        <Badge variant="outline">
          <Coins className="size-3 text-gold" aria-hidden="true" />
          {reward.credits!.toLocaleString()} {copy.credits}
        </Badge>
      )}
      {hasAsString && <Badge variant="highlight">{reward.asString}</Badge>}
    </div>
  );
}
