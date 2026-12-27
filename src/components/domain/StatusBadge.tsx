import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusTone =
  | "active"
  | "away"
  | "warm"
  | "cold"
  | "day"
  | "night"
  | "info"
  | "elite";

const STATUS_STYLE_MAP: Record<StatusTone, string> = {
  active: "bg-success/14 text-success border-success/25",
  away: "bg-muted/70 text-muted-foreground border-transparent",
  warm: "bg-warning/14 text-warning border-warning/25",
  cold: "bg-cyan/14 text-cyan border-cyan/25",
  day: "bg-gold/14 text-gold border-gold/25",
  night:
    "bg-indigo-500/16 text-indigo-300 border-indigo-400/30 light:text-indigo-700",
  info: "bg-muted/75 text-foreground border-transparent",
  elite: "bg-gold/16 text-gold border-gold/35",
};

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  icon?: React.ReactNode;
  className?: string;
}

export function StatusBadge({
  label,
  tone = "info",
  icon,
  className,
}: StatusBadgeProps) {
  return (
    <Badge className={cn("capitalize", STATUS_STYLE_MAP[tone], className)}>
      {icon}
      <span>{label}</span>
    </Badge>
  );
}

const TIER_STYLES: Record<string, string> = {
  lith: "bg-muted/80 text-foreground border-transparent",
  meso: "bg-muted/80 text-foreground border-transparent",
  neo: "bg-muted/80 text-foreground border-transparent",
  axi: "bg-gold/14 text-gold border-gold/30",
  requiem: "bg-danger/12 text-danger border-danger/25",
  omnia: "bg-void/16 text-void border-void/35",
};

export function TierBadge({
  tier,
  className,
}: {
  tier?: string;
  className?: string;
}) {
  const label = tier ?? "—";
  const style =
    TIER_STYLES[label.toLowerCase()] ?? "bg-muted text-muted-foreground";
  return <Badge className={cn(style, className)}>{label}</Badge>;
}

export function FactionBadge({
  faction,
  factionKey: _factionKey,
  icon,
  className,
}: {
  faction: string;
  factionKey?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge
      className={cn(
        "gap-1 border-transparent bg-muted/60 text-muted-foreground",
        className,
      )}
    >
      {icon}
      <span className="max-w-[140px] truncate">{faction}</span>
    </Badge>
  );
}
