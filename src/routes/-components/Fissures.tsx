import { useMemo } from "react";
import { FilterX, Sparkles, Swords } from "lucide-react";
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
import type { FissureTab } from "@/stores/preferences.store";
import { getNodeInfo } from "@/utils/getNodeInfo";
import { sortFissures } from "@/utils/sortFissures";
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
  const tab = usePreferencesStore((s) => s.fissureFilters.tab);
  const selectedTiers = usePreferencesStore((s) => s.fissureFilters.tiers);
  const setFissureTab = usePreferencesStore((s) => s.setFissureTab);
  const toggleFissureTier = usePreferencesStore((s) => s.toggleFissureTier);
  const resetFissureFilters = usePreferencesStore((s) => s.resetFissureFilters);

  const grouped = useMemo(() => {
    const normal: Fissure[] = [];
    const steelPath: Fissure[] = [];
    const voidStorm: Fissure[] = [];

    for (const fissure of data) {
      if (fissure.isStorm) {
        voidStorm.push(fissure);
      } else if (fissure.isHard) {
        steelPath.push(fissure);
      } else {
        normal.push(fissure);
      }
    }

    return {
      normal: sortFissures(normal),
      steelPath: sortFissures(steelPath),
      voidStorm: sortFissures(voidStorm),
    };
  }, [data]);

  const activeList = grouped[tab];

  const filteredList = useMemo(() => {
    if (selectedTiers.length === 0) return activeList;
    const lowered = new Set(selectedTiers.map((t) => t.toLowerCase()));
    return activeList.filter((f) =>
      f.tier ? lowered.has(f.tier.toLowerCase()) : false,
    );
  }, [activeList, selectedTiers]);

  return (
    <SectionCard
      id="section-fissures"
      title={copy.sections.fissures}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.fissure}
          alt={copy.sections.fissures}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={Sparkles}
        />
      }
      badge={<SectionCountBadge count={filteredList.length} />}
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && data.length === 0}
      emptyTitle={copy.fissures.emptyTitle}
      emptyDescription={copy.fissures.emptyDescription}
      skeleton={<FissuresSkeleton />}
      {...sectionProps}
    >
      <Tabs
        value={tab}
        onValueChange={(value) => setFissureTab(value as FissureTab)}
      >
        <TabsList>
          <TabsTrigger value="normal">
            <span>{copy.fissures.normal}</span>
            <span className="text-[11px] opacity-70 tabular-nums">
              {grouped.normal.length}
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
              {grouped.steelPath.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="voidStorm">
            <GameIcon
              src={WARFRAME_ICONS.activities.archwing}
              alt="Void Storm"
              size="xs"
              tintClassName="bg-current"
              fallbackIcon={Sparkles}
            />
            <span>{copy.fissures.voidStorm}</span>
            <span className="text-[11px] opacity-70 tabular-nums">
              {grouped.voidStorm.length}
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Relic tier filters */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label={copy.fissures.allTiers}
      >
        {RELIC_TIERS.map((tier) => {
          const active = selectedTiers.includes(tier);
          return (
            <button
              key={tier}
              type="button"
              onClick={() => toggleFissureTier(tier)}
              aria-pressed={active}
              className={cn(
                "inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                active
                  ? "border-primary/50 bg-primary/15 text-primary"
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

        {selectedTiers.length > 0 && (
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

      {filteredList.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            {copy.fissures.emptyTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {copy.fissures.emptyDescription}
          </p>
          {selectedTiers.length > 0 && (
            <Button variant="outline" size="xs" onClick={resetFissureFilters}>
              {copy.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        <ScrollArea className={cn(filteredList.length > 6 && "max-h-[420px] pr-2")}>
          <div
            className={cn(
              "grid grid-cols-1 gap-2 sm:grid-cols-2",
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
                      <Badge variant="outline" className="gap-1">
                        <MissionIcon className="size-3 text-primary" aria-hidden="true" />
                        <span className="truncate max-w-[120px]">{missionType}</span>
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
