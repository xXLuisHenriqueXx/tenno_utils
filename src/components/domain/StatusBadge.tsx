import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusTone = "active" | "away" | "warm" | "cold" | "day" | "night" | "info" | "elite";

const STATUS_STYLE_MAP: Record<StatusTone, string> = {
  active: "bg-success/15 text-success border-success/30",
  away: "bg-muted text-muted-foreground border-border",
  warm: "bg-warning/15 text-warning border-warning/30",
  cold: "bg-cyan/15 text-cyan border-cyan/30",
  day: "bg-gold/15 text-gold border-gold/30",
  night: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30 light:text-indigo-700",
  info: "bg-primary/15 text-primary border-primary/30",
  elite: "bg-gold/20 text-gold border-gold/40",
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
  lith: "bg-amber-500/15 text-amber-300 border-amber-500/30 light:text-amber-800",
  meso: "bg-sky-500/15 text-sky-300 border-sky-500/30 light:text-sky-800",
  neo: "bg-violet-500/15 text-violet-300 border-violet-500/30 light:text-violet-800",
  axi: "bg-gold/18 text-gold border-gold/40",
  requiem: "bg-rose-500/15 text-rose-300 border-rose-500/30 light:text-rose-800",
  omnia: "bg-cyan/18 text-cyan border-cyan/40",
};

export function TierBadge({
  tier,
  className,
}: {
  tier?: string;
  className?: string;
}) {
  const label = tier ?? "—";
  const style = TIER_STYLES[label.toLowerCase()] ?? "bg-muted text-muted-foreground";
  return <Badge className={cn(style, className)}>{label}</Badge>;
}

const FACTION_STYLES: Record<string, string> = {
  grineer: "bg-orange-500/12 text-orange-300 border-orange-500/25 light:text-orange-800",
  corpus: "bg-sky-500/12 text-sky-300 border-sky-500/25 light:text-sky-800",
  infested: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25 light:text-emerald-800",
  infestation: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25 light:text-emerald-800",
  orokin: "bg-gold/15 text-gold border-gold/30",
  "orokin corrupted": "bg-gold/15 text-gold border-gold/30",
  narmer: "bg-amber-500/15 text-amber-300 border-amber-500/30 light:text-amber-800",
  sentient: "bg-rose-500/15 text-rose-300 border-rose-500/30 light:text-rose-800",
  murmur: "bg-stone-400/15 text-stone-300 border-stone-400/25 light:text-stone-700",
  "man in the wall": "bg-stone-400/15 text-stone-300 border-stone-400/25 light:text-stone-700",
  scaldra: "bg-lime-500/12 text-lime-300 border-lime-500/25 light:text-lime-800",
  techrot: "bg-fuchsia-500/12 text-fuchsia-300 border-fuchsia-500/25 light:text-fuchsia-800",
  crossfire: "bg-purple-500/12 text-purple-300 border-purple-500/25 light:text-purple-800",
};

export function FactionBadge({
  faction,
  factionKey,
  icon,
  className,
}: {
  faction: string;
  factionKey?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const lookup = (factionKey ?? faction).toLowerCase();
  const style = FACTION_STYLES[lookup] ?? "bg-muted text-muted-foreground border-border";
  return (
    <Badge className={cn("gap-1", style, className)}>
      {icon}
      <span className="truncate max-w-[140px]">{faction}</span>
    </Badge>
  );
}
