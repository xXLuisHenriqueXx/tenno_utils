import { useMemo } from "react";
import { FilterX, SlidersHorizontal, Sparkles, Swords, Zap } from "lucide-react";
import {
  Countdown,
  FactionBadge,
  GameIcon,
  ItemRow,
  SectionCard,
  SectionCountBadge,
  TierBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Fissure } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import {
  resolveFissureIcon,
  resolveMissionTypeIcon,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { usePreferencesStore } from "@/stores/preferences.store";
import {
  FISSURE_MISSION_TYPES,
  filterAndSortFissures,
  isOmniaFissure,
} from "@/utils/fissureFilters";
import type { FissureDifficulty } from "@/utils/fissureFilters";
import { getNodeInfo } from "@/utils/getNodeInfo";
import type { BaseSectionProps } from "./section.types";

const RELIC_TIERS = ["Lith", "Meso", "Neo", "Axi", "Requiem", "Omnia"] as const;

interface FissuresProps extends BaseSectionProps {
  data: Fissure[];
}

function FissuresSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-9 w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-2 @lg/card:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function Fissures({
  data,
  language,
  compact,
  ...sectionProps
}: FissuresProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";
  const filters = usePreferencesStore((s) => s.fissureFilters);
  const setFissureDifficulty = usePreferencesStore(
    (s) => s.setFissureDifficulty,
  );
  const toggleFissureStorms = usePreferencesStore((s) => s.toggleFissureStorms);
  const toggleFissureTier = usePreferencesStore((s) => s.toggleFissureTier);
  const toggleFissureMissionType = usePreferencesStore(
    (s) => s.toggleFissureMissionType,
  );
  const toggleFissureFastFarm = usePreferencesStore(
    (s) => s.toggleFissureFastFarm,
  );
  const toggleFissureOmniaOnly = usePreferencesStore(
    (s) => s.toggleFissureOmniaOnly,
  );
  const resetFissureFilters = usePreferencesStore((s) => s.resetFissureFilters);

  const counts = useMemo(() => {
    let normal = 0;
    let steelPath = 0;
    let storms = 0;
    let omnia = 0;

    for (const fissure of data) {
      if (fissure.expired) continue;
      if (isOmniaFissure(fissure)) omnia += 1;
      if (fissure.isStorm) {
        storms += 1;
      } else if (fissure.isHard) {
        steelPath += 1;
      } else {
        normal += 1;
      }
    }

    return {
      all: normal + steelPath + (filters.includeStorms ? storms : 0),
      normal,
      steelPath,
      storms,
      omnia,
    };
  }, [data, filters.includeStorms]);

  const filteredList = useMemo(
    () => filterAndSortFissures(data, filters),
    [data, filters],
  );

  const popoverFilterCount =
    filters.tiers.length + filters.missionTypes.length;

  const hasActiveFilters =
    filters.difficulty !== "all" ||
    filters.includeStorms ||
    popoverFilterCount > 0 ||
    filters.fastFarmOnly ||
    filters.omniaOnly;

  return (
    <SectionCard
      id="section-fissures"
      title={copy.sections.fissures}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.fissure}
          alt={copy.sections.fissures}
          size="sm"
          tintClassName="bg-void"
          fallbackIcon={Sparkles}
        />
      }
      badge={<SectionCountBadge count={filteredList.length} />}
      language={language}
      compact={compact}
      isEmpty={
        !sectionProps.isLoading && !sectionProps.isError && data.length === 0
      }
      emptyTitle={copy.fissures.emptyTitle}
      emptyDescription={copy.fissures.emptyDescription}
      skeleton={<FissuresSkeleton />}
      {...sectionProps}
    >
      {/* Consolidated Single-Row Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={filters.difficulty}
          onValueChange={(value) =>
            setFissureDifficulty(value as FissureDifficulty)
          }
        >
          <TabsList>
            <TabsTrigger value="all">
              <span>{copy.fissures.all}</span>
              <span className="text-[11px] opacity-70 tabular-nums">
                {counts.all}
              </span>
            </TabsTrigger>
            <TabsTrigger value="normal">
              <span>{copy.fissures.normal}</span>
              <span className="text-[11px] opacity-70 tabular-nums">
                {counts.normal}
              </span>
            </TabsTrigger>
            <TabsTrigger value="steelPath">
              <span>SP</span>
              <span className="text-[11px] opacity-70 tabular-nums">
                {counts.steelPath}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Fast Farm preset */}
          <button
            type="button"
            onClick={toggleFissureFastFarm}
            aria-pressed={filters.fastFarmOnly}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.fastFarmOnly
                ? "border-gold/45 bg-gold/14 text-gold"
                : "border-transparent bg-surface-elevated/60 text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
            )}
          >
            <Zap className="size-3" aria-hidden="true" />
            <span>{copy.fissures.fastFarm}</span>
          </button>

          {/* Omnia toggle */}
          <button
            type="button"
            onClick={toggleFissureOmniaOnly}
            aria-pressed={filters.omniaOnly}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.omniaOnly
                ? "border-void/45 bg-void/16 text-void"
                : "border-transparent bg-surface-elevated/60 text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
            )}
          >
            <Sparkles className="size-3" aria-hidden="true" />
            <span>{copy.fissures.omniaOnly}</span>
            <span className="text-[10px] opacity-75 tabular-nums">
              {counts.omnia}
            </span>
          </button>

          {/* Void Storm toggle */}
          <button
            type="button"
            onClick={toggleFissureStorms}
            aria-pressed={filters.includeStorms}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.includeStorms
                ? "border-cyan/45 bg-cyan/14 text-cyan"
                : "border-transparent bg-surface-elevated/60 text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
            )}
          >
            <span>{copy.fissures.voidStorm}</span>
            <span className="text-[10px] opacity-75 tabular-nums">
              {counts.storms}
            </span>
          </button>

          {/* Consolidated Relic Era & Mission Type Popover */}
          <Popover>
            <PopoverTrigger
              aria-label={isPt ? "Filtros de relíquia e missão" : "Relic and mission filters"}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                popoverFilterCount > 0
                  ? "border-primary/45 bg-primary/14 text-primary"
                  : "border-border/80 bg-surface-elevated/60 text-foreground hover:bg-surface-elevated",
              )}
            >
              <SlidersHorizontal className="size-3" aria-hidden="true" />
              <span>{isPt ? "Filtros" : "Filters"}</span>
              {popoverFilterCount > 0 && (
                <span className="rounded bg-primary/25 px-1 font-mono text-[10px] tabular-nums">
                  {popoverFilterCount}
                </span>
              )}
            </PopoverTrigger>

            <PopoverContent align="end" className="w-80 space-y-3 p-3.5">
              {/* Relic Tiers */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-foreground">
                  {isPt ? "Era da Relíquia" : "Relic Tier"}
                </p>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="group"
                  aria-label={copy.fissures.allTiers}
                >
                  {RELIC_TIERS.map((tier) => {
                    const active = filters.tiers.includes(tier);
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => toggleFissureTier(tier)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors",
                          active
                            ? "border-primary/50 bg-primary/15 text-primary"
                            : "border-border/70 bg-surface-elevated/50 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <GameIcon
                          src={resolveFissureIcon(tier)}
                          alt=""
                          size="xs"
                          fallbackIcon={Sparkles}
                        />
                        <span>{tier}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mission Types */}
              <div className="space-y-1.5 border-t border-border/60 pt-2.5">
                <p className="text-xs font-medium text-foreground">
                  {copy.fissures.missionTypes}
                </p>
                <div
                  className="flex flex-wrap gap-1"
                  role="group"
                  aria-label={copy.fissures.missionTypes}
                >
                  {FISSURE_MISSION_TYPES.map((mission) => {
                    const active = filters.missionTypes.includes(mission);
                    return (
                      <button
                        key={mission}
                        type="button"
                        onClick={() => toggleFissureMissionType(mission)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex h-6 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors",
                          active
                            ? "border-primary/50 bg-primary/15 text-primary"
                            : "border-border/70 bg-surface-elevated/40 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {mission}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasActiveFilters && (
                <div className="border-t border-border/60 pt-2">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={resetFissureFilters}
                    className="w-full text-muted-foreground"
                  >
                    <FilterX className="size-3.5" />
                    {copy.clearFilters}
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={resetFissureFilters}
              aria-label={copy.clearFilters}
              title={copy.clearFilters}
              className="text-muted-foreground"
            >
              <FilterX className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Fissures Grid */}
      {filteredList.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated/40 px-3 py-2.5 text-xs">
          <p className="text-muted-foreground">{copy.fissures.emptyDescription}</p>
          {hasActiveFilters && (
            <Button variant="outline" size="xs" onClick={resetFissureFilters}>
              {copy.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        <ScrollArea
          className={cn(
            "pr-1",
            compact ? "max-h-[360px]" : "max-h-[560px]",
          )}
        >
          <div
            className={cn(
              "grid grid-cols-1 gap-1.5 pr-1 pb-1.5 @lg/card:grid-cols-2",
              compact && "gap-1.5",
            )}
          >
            {filteredList.map((fissure) => {
              const { name, planet } = getNodeInfo(
                fissure.node ?? fissure.nodeKey,
              );
              const missionType =
                fissure.missionType ?? fissure.missionTypeKey ?? copy.unknown;
              const missionKey = fissure.missionTypeKey ?? missionType;
              const faction =
                fissure.enemy ?? fissure.enemyKey ?? copy.unknown;
              const factionKey = fissure.enemyKey ?? faction;
              const MissionIcon = resolveMissionTypeIcon(missionKey);

              return (
                <ItemRow
                  key={fissure.id ?? `${fissure.node}-${fissure.tier}`}
                  compact={compact}
                  highlighted={isOmniaFissure(fissure)}
                  leading={
                    <GameIcon
                      src={resolveFissureIcon(fissure.tier)}
                      alt={fissure.tier ?? "Relic"}
                      size={compact ? "sm" : "md"}
                      fallbackIcon={Sparkles}
                    />
                  }
                  title={name}
                  subtitle={planet}
                  meta={
                    <>
                      <TierBadge tier={fissure.tier} />
                      {fissure.isHard && (
                        <Badge variant="gold" className="gap-1">
                          <Swords className="size-2.5" aria-hidden="true" />
                          <span>SP</span>
                        </Badge>
                      )}
                      {fissure.isStorm && (
                        <Badge variant="cyan" className="text-[10px]">
                          Storm
                        </Badge>
                      )}
                      <Badge
                        variant="default"
                        className="gap-1 bg-muted/65 text-muted-foreground"
                      >
                        <MissionIcon
                          className="size-3 opacity-80"
                          aria-hidden="true"
                        />
                        <span className="max-w-[110px] truncate">
                          {missionType}
                        </span>
                      </Badge>
                      <FactionBadge faction={faction} factionKey={factionKey} />
                    </>
                  }
                  trailing={
                    <Countdown
                      target={fissure.expiry}
                      language={language}
                      size="sm"
                    />
                  }
                />
              );
            })}
          </div>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
