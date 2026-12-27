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
  variant?: "card" | "strip";
}

function getCycleTone(state?: string) {
  const lower = state?.toLowerCase() ?? "";
  if (lower === "day" || lower === "fass" || lower === "joy") {
    return { tone: "day" as const, icon: <Sun className="size-3" /> };
  }
  if (
    lower === "night" ||
    lower === "vome" ||
    lower === "sorrow" ||
    lower === "fear"
  ) {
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

function CyclesSkeleton({ strip }: { strip?: boolean }) {
  return (
    <div
      className={cn(
        "grid gap-2",
        strip
          ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
          : "grid-cols-1 @xs/card:grid-cols-2 @lg/card:grid-cols-3",
      )}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("w-full rounded-xl", strip ? "h-[68px]" : "h-24")}
        />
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
  variant = "card",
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

  // Compact horizontal telemetry strip for top of Live view
  if (variant === "strip") {
    if (sectionProps.isLoading) {
      return <CyclesSkeleton strip />;
    }

    if (!hasAny) {
      return null;
    }

    return (
      <section
        id="section-cycles"
        aria-label={copy.sections.cycles}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {items.map((cycle) => {
          const visual = getCycleTone(cycle.state);
          return (
            <div
              key={cycle.id}
              className="relative flex flex-col justify-between gap-1.5 overflow-hidden rounded-xl border border-border/80 bg-card px-3 pt-2.5 pb-3 transition-colors duration-150 hover:border-border"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-xs font-medium text-foreground">
                  {cycle.name}
                </span>
                <StatusBadge
                  label={cycle.state ?? copy.unknown}
                  tone={visual.tone}
                  icon={visual.icon}
                  className="h-5 px-1.5 py-0 text-[10px]"
                />
              </div>

              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[10px] text-muted-foreground">
                  {cycle.subtitle}
                </span>
                <Countdown
                  target={cycle.expiry}
                  language={language}
                  size="sm"
                  showIcon={false}
                  className="border-transparent bg-transparent px-0 py-0 text-[11px]"
                />
              </div>

              <div className="absolute inset-x-0 bottom-0">
                <CycleProgressBar
                  cycleId={cycle.id}
                  state={cycle.state}
                  activation={cycle.activation}
                  expiry={cycle.expiry}
                  tone={visual.tone}
                  className="h-[3px] rounded-none bg-muted/50"
                />
              </div>
            </div>
          );
        })}
      </section>
    );
  }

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
          "grid grid-cols-1 gap-2 @xs/card:grid-cols-2 @lg/card:grid-cols-3",
          compact && "gap-1.5",
        )}
      >
        {items.map((cycle) => {
          const visual = getCycleTone(cycle.state);

          return (
            <div
              key={cycle.id}
              className={cn(
                "flex flex-col justify-between gap-2 rounded-lg bg-surface-elevated/50 transition-colors duration-150 hover:bg-surface-elevated/80",
                compact ? "p-2.5" : "p-3",
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <GameIcon
                  src={cycle.icon}
                  alt={cycle.name}
                  size="sm"
                  fallbackIcon={Compass}
                  tintClassName="bg-muted-foreground"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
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
