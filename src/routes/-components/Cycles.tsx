import { Compass, Flame, Moon, Snowflake, Sun, SunMoon } from "lucide-react";
import {
  Countdown,
  CycleProgressBar,
  GameIcon,
  SectionCard,
  StatusBadge,
} from "@/components/domain";
import type { OpenWorldCycleId } from "@/components/domain/CycleProgressBar";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  CambionCycle,
  CetusCycle,
  DuviriCycle,
  EarthCycle,
  VallisCycle,
  ZarimanCycle,
} from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import type { BaseSectionProps } from "./section.types";

interface CyclesProps extends BaseSectionProps {
  earth: EarthCycle | null;
  vallis: VallisCycle | null;
  cambion: CambionCycle | null;
  cetus: CetusCycle | null;
  duviri: DuviriCycle | null;
  zariman: ZarimanCycle | null;
}

function getCycleTone(state?: string) {
  const lower = state?.toLowerCase() ?? "";
  if (lower === "day" || lower === "fass" || lower === "joy") {
    return { tone: "day" as const, icon: <Sun className="size-3" /> };
  }
  if (lower === "night" || lower === "vome" || lower === "sorrow" || lower === "fear") {
    return { tone: "night" as const, icon: <Moon className="size-3" /> };
  }
  if (lower === "warm" || lower === "anger") {
    return { tone: "warm" as const, icon: <Flame className="size-3" /> };
  }
  if (lower === "cold" || lower === "envy") {
    return { tone: "cold" as const, icon: <Snowflake className="size-3" /> };
  }
  return { tone: "info" as const, icon: undefined };
}

function CyclesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-2 rounded-xl border border-border/80 bg-surface-elevated/40 p-3"
        >
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-md" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function Cycles({
  earth,
  vallis,
  cambion,
  cetus,
  duviri,
  zariman,
  language,
  compact,
  ...sectionProps
}: CyclesProps) {
  const copy = getUiCopy(language);

  const items: Array<{
    id: OpenWorldCycleId;
    name: string;
    subtitle: string;
    state?: string;
    activation?: string;
    expiry?: string;
    icon?: string;
  }> = [
    {
      id: "cetus",
      name: "Cetus",
      subtitle: "Plains of Eidolon",
      state: cetus?.state,
      activation: cetus?.activation,
      expiry: cetus?.expiry,
      icon: WARFRAME_ICONS.syndicates.ostron,
    },
    {
      id: "vallis",
      name: "Orb Vallis",
      subtitle: "Fortuna",
      state: vallis?.state,
      activation: vallis?.activation,
      expiry: vallis?.expiry,
      icon: WARFRAME_ICONS.syndicates.solaris,
    },
    {
      id: "cambion",
      name: "Cambion Drift",
      subtitle: "Deimos",
      state: cambion?.state,
      activation: cambion?.activation,
      expiry: cambion?.expiry,
      icon: WARFRAME_ICONS.syndicates.necraloid,
    },
    {
      id: "duviri",
      name: "Duviri",
      subtitle: "Spiral",
      state: duviri?.state,
      activation: duviri?.activation,
      expiry: duviri?.expiry,
      icon: undefined,
    },
    {
      id: "zariman",
      name: "Zariman",
      subtitle: "Chrysalith",
      state: zariman?.state,
      activation: zariman?.activation,
      expiry: zariman?.expiry,
      icon: WARFRAME_ICONS.syndicates.holdfasts,
    },
    {
      id: "earth",
      name: language === "pt" ? "Terra" : "Earth",
      subtitle: "Forest",
      state: earth?.state,
      activation: earth?.activation,
      expiry: earth?.expiry,
      icon: WARFRAME_ICONS.syndicates.earth,
    },
  ];

  const hasAny = items.some((item) => Boolean(item.state || item.expiry));

  return (
    <SectionCard
      id="section-cycles"
      title={copy.sections.cycles}
      icon={<SunMoon className="size-4" aria-hidden="true" />}
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !hasAny}
      emptyTitle={copy.empty.cyclesTitle}
      emptyDescription={copy.empty.cyclesDesc}
      skeleton={<CyclesSkeleton />}
      {...sectionProps}
    >
      <div
        className={cn(
          "grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3",
          compact && "gap-1.5",
        )}
      >
        {items.map((cycle) => {
          const visual = getCycleTone(cycle.state);

          return (
            <div
              key={cycle.id}
              className={cn(
                "flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-surface-elevated/55 transition-colors hover:border-primary/30",
                compact ? "p-2.5" : "p-3",
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <GameIcon
                  src={cycle.icon}
                  alt={cycle.name}
                  size="sm"
                  fallbackIcon={Compass}
                  tintClassName="bg-primary"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {cycle.name}
                  </p>
                  {!compact && (
                    <p className="truncate text-[11px] text-muted-foreground">
                      {cycle.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <StatusBadge
                  label={cycle.state ?? copy.unknown}
                  tone={visual.tone}
                  icon={visual.icon}
                />
                <Countdown
                  target={cycle.expiry}
                  language={language}
                  size="sm"
                />
              </div>

              <CycleProgressBar
                cycleId={cycle.id}
                state={cycle.state}
                activation={cycle.activation}
                expiry={cycle.expiry}
                tone={visual.tone}
              />
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
