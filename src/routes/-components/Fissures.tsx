import { useMemo } from "react";
import { FilterX, Sparkles, Swords, Zap } from "lucide-react";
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
      <Skeleton className="h-10 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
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

  const hasActiveFilters =
    filters.difficulty !== "all" ||
    filters.includeStorms ||
    filters.tiers.length > 0 ||
    filters.missionTypes.length > 0 ||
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
      {/* Difficulty Tabs + Quick Toggles (Omnia, Fast Farm, Void Storm) */}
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
              <GameIcon
                src={WARFRAME_ICONS.activities.steelPath}
                alt="Steel Path"
                size="xs"
                tintClassName="bg-current"
                fallbackIcon={Swords}
              />
              <span>{copy.fissures.steelPath}</span>
              <span className="text-[11px] opacity-70 tabular-nums">
                {counts.steelPath}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Fast Farm preset toggle */}
          <button
            type="button"
            onClick={toggleFissureFastFarm}
            aria-pressed={filters.fastFarmOnly}
            className={cn(
              "inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.fastFarmOnly
                ? "border-gold/50 bg-gold/18 text-gold"
                : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Zap className="size-3" aria-hidden="true" />
            <span>{copy.fissures.fastFarm}</span>
          </button>

          {/* Dedicated Omnia Fissures toggle */}
          <button
            type="button"
            onClick={toggleFissureOmniaOnly}
            aria-pressed={filters.omniaOnly}
            className={cn(
              "inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.omniaOnly
                ? "border-void/55 bg-void/18 text-void"
                : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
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
              "inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filters.includeStorms
                ? "border-cyan/50 bg-cyan/15 text-cyan"
                : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <GameIcon
              src={WARFRAME_ICONS.activities.archwing}
              alt=""
              size="xs"
              tintClassName="bg-current"
              fallbackIcon={Sparkles}
            />
            <span>{copy.fissures.voidStorm}</span>
            <span className="text-[10px] opacity-75 tabular-nums">
              {counts.storms}
            </span>
          </button>
        </div>
      </div>

      {/* Relic tier filters */}
      <div
        className="flex flex-wrap items-center gap-1.5"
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
                "inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                active
                  ? "border-void/55 bg-void/18 text-void"
                  : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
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

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="xs"
            onClick={resetFissureFilters}
            className="text-muted-foreground"
          >
            <FilterX className="size-3.5" />
            {copy.clearFilters}
          </Button>
        )}
      </div>

      {/* Mission type quick filters */}
      {!compact && (
        <div
          className="flex flex-wrap items-center gap-1"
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
                  "inline-flex min-h-[26px] cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/70 bg-card/50 text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {mission}
              </button>
            );
          })}
        </div>
      )}

      {filteredList.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            {copy.fissures.emptyTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {copy.fissures.emptyDescription}
          </p>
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
            compact ? "max-h-[340px]" : "max-h-[440px]",
          )}
        >
          <div
            className={cn(
              "grid grid-cols-1 gap-2 pr-1 pb-1.5 sm:grid-cols-2",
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
                      size={compact ? "md" : "lg"}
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
                      <Badge variant="outline" className="gap-1">
                        <MissionIcon
                          className="size-3 text-void"
                          aria-hidden="true"
                        />
                        <span className="max-w-[120px] truncate">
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
