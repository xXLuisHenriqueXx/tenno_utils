import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FilterX,
  Search,
  Sparkles,
  Star,
  Swords,
} from "lucide-react";
import {
  GameIcon,
  SectionCard,
  SectionCountBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { Invasion } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { resolveFactionIcon, resolveRewardImage } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { usePreferencesStore } from "@/stores/preferences.store";
import { getInvasionIndividualsInfos } from "@/utils/getInvasionIndividualsInfos";
import { getNodeInfo } from "@/utils/getNodeInfo";
import { partitionInvasions } from "@/utils/valuableInvasions";
import type { ValuableRewardMatcher } from "@/utils/valuableInvasions";
import type { BaseSectionProps } from "./section.types";

const INVASION_FACTIONS = ["Grineer", "Corpus", "Infestation"] as const;

interface InvasionsProps extends BaseSectionProps {
  data: Invasion[];
}

function InvasionsSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}

export function Invasions({
  data,
  language,
  compact,
  ...sectionProps
}: InvasionsProps) {
  const copy = getUiCopy(language);
  const [showCommon, setShowCommon] = useState(false);

  const selectedFactions = usePreferencesStore(
    (s) => s.invasionFilters.factions,
  );
  const rewardQuery = usePreferencesStore((s) => s.invasionFilters.rewardQuery);
  const toggleInvasionFaction = usePreferencesStore(
    (s) => s.toggleInvasionFaction,
  );
  const setInvasionRewardQuery = usePreferencesStore(
    (s) => s.setInvasionRewardQuery,
  );
  const resetInvasionFilters = usePreferencesStore(
    (s) => s.resetInvasionFilters,
  );
  const favorites = usePreferencesStore((s) => s.favorites);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);

  const activeInvasions = useMemo(
    () => data.filter((invasion) => !invasion.completed),
    [data],
  );

  const filteredInvasions = useMemo(() => {
    const query = rewardQuery.trim().toLowerCase();
    return activeInvasions.filter((inv) => {
      const attackerKey = (
        inv.attacker?.factionKey ??
        inv.attacker?.faction ??
        ""
      ).toLowerCase();
      const defenderKey = (
        inv.defender?.factionKey ??
        inv.defender?.faction ??
        ""
      ).toLowerCase();

      if (selectedFactions.length > 0) {
        const matchesFaction = selectedFactions.some((f) => {
          const lf = f.toLowerCase();
          return attackerKey.includes(lf) || defenderKey.includes(lf);
        });
        if (!matchesFaction) return false;
      }

      if (query) {
        const attackerInfo = getInvasionIndividualsInfos(inv.attacker);
        const defenderInfo = getInvasionIndividualsInfos(inv.defender);
        const haystack =
          `${attackerInfo.reward} ${defenderInfo.reward} ${inv.node ?? ""} ${inv.desc ?? ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [activeInvasions, selectedFactions, rewardQuery]);

  const { valuable, common } = useMemo(
    () => partitionInvasions(filteredInvasions),
    [filteredInvasions],
  );

  const hasFilters =
    selectedFactions.length > 0 || rewardQuery.trim().length > 0;
  const commonExpanded = showCommon || rewardQuery.trim().length > 0;

  const isRewardWatched = (label: string) =>
    label !== "No reward" &&
    favorites.some((fav) => label.toLowerCase().includes(fav.toLowerCase()));

  const renderInvasionCard = (
    invasion: Invasion,
    valuableMatches: ValuableRewardMatcher[] = [],
  ) => {
    const { name, planet } = getNodeInfo(invasion.node ?? invasion.nodeKey);
    const attacker = getInvasionIndividualsInfos(invasion.attacker);
    const defender = getInvasionIndividualsInfos(invasion.defender);
    const progress = Math.max(
      0,
      Math.min(100, Math.round(invasion.completion ?? 0)),
    );

    const attackerImg = resolveRewardImage({
      thumbnail: attacker.thumbnail,
      name: attacker.reward,
    });
    const defenderImg = resolveRewardImage({
      thumbnail: defender.thumbnail,
      name: defender.reward,
    });

    const attackerWatched = isRewardWatched(attacker.reward);
    const defenderWatched = isRewardWatched(defender.reward);
    const isValuable = valuableMatches.length > 0;

    return (
      <div
        key={invasion.id ?? `${name}-${invasion.desc}`}
        className={cn(
          "flex flex-col gap-3 rounded-xl border border-border/80 bg-surface-elevated/55",
          compact ? "p-3" : "p-3.5",
          (attackerWatched || defenderWatched || isValuable) &&
            "border-gold/55 bg-gold/8 shadow-xs",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {name}
              </p>
              {isValuable && (
                <Badge variant="gold" className="gap-1 text-[10px] font-semibold">
                  <Sparkles className="size-2.5" aria-hidden="true" />
                  <span>{copy.invasions.highValueBadge}</span>
                </Badge>
              )}
              {valuableMatches.map((match) => (
                <Badge
                  key={match.id}
                  variant="gold"
                  className="text-[10px] opacity-90"
                >
                  {language === "pt" ? match.labelPt : match.labelEn}
                </Badge>
              ))}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {planet}
              {invasion.desc ? ` · ${invasion.desc}` : ""}
            </p>
          </div>
          <Badge variant="outline" className="tabular-nums">
            {progress}%
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          {/* Attacker */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/70 p-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <GameIcon
                src={attackerImg ?? attacker.icon}
                alt={attacker.reward}
                size="lg"
                tintClassName={!attackerImg ? "bg-foreground" : undefined}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {attacker.faction}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {attacker.reward === "No reward"
                    ? copy.noReward
                    : attacker.reward}
                </p>
              </div>
            </div>
            {attacker.reward !== "No reward" && (
              <button
                type="button"
                onClick={() => toggleFavorite(attacker.reward)}
                aria-label={
                  attackerWatched ? copy.unpinFavorite : copy.pinFavorite
                }
                aria-pressed={attackerWatched}
                className={cn(
                  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted",
                  attackerWatched
                    ? "text-gold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Star
                  className={cn(
                    "size-3.5",
                    attackerWatched && "fill-current",
                  )}
                />
              </button>
            )}
          </div>

          <div className="hidden items-center justify-center sm:flex">
            <Swords
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          {/* Defender */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/70 p-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <GameIcon
                src={defenderImg ?? defender.icon}
                alt={defender.reward}
                size="lg"
                tintClassName={!defenderImg ? "bg-foreground" : undefined}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {defender.faction}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {defender.reward === "No reward"
                    ? copy.noReward
                    : defender.reward}
                </p>
              </div>
            </div>
            {defender.reward !== "No reward" && (
              <button
                type="button"
                onClick={() => toggleFavorite(defender.reward)}
                aria-label={
                  defenderWatched ? copy.unpinFavorite : copy.pinFavorite
                }
                aria-pressed={defenderWatched}
                className={cn(
                  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted",
                  defenderWatched
                    ? "text-gold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Star
                  className={cn(
                    "size-3.5",
                    defenderWatched && "fill-current",
                  )}
                />
              </button>
            )}
          </div>
        </div>

        <Progress value={progress}>
          <ProgressLabel>{copy.progress}</ProgressLabel>
          <ProgressValue />
        </Progress>
      </div>
    );
  };

  return (
    <SectionCard
      id="section-invasions"
      title={copy.sections.invasions}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.invasion}
          alt={copy.sections.invasions}
          size="sm"
          fallbackIcon={Swords}
        />
      }
      badge={
        <div className="flex items-center gap-1">
          {valuable.length > 0 && (
            <Badge variant="gold" className="gap-1 px-2 py-0 text-[11px] tabular-nums">
              <Sparkles className="size-2.5" aria-hidden="true" />
              <span>{valuable.length}</span>
            </Badge>
          )}
          <SectionCountBadge count={filteredInvasions.length} />
        </div>
      }
      language={language}
      compact={compact}
      isEmpty={
        !sectionProps.isLoading &&
        !sectionProps.isError &&
        activeInvasions.length === 0
      }
      emptyIcon={<Swords className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.invasionsTitle}
      emptyDescription={copy.empty.invasionsDesc}
      skeleton={<InvasionsSkeleton />}
      {...sectionProps}
    >
      {/* Faction + Reward Filters */}
      <div className="flex flex-wrap items-center gap-1.5">
        {INVASION_FACTIONS.map((faction) => {
          const active = selectedFactions.includes(faction);
          return (
            <button
              key={faction}
              type="button"
              onClick={() => toggleInvasionFaction(faction)}
              aria-pressed={active}
              className={cn(
                "inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                active
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <GameIcon
                src={resolveFactionIcon(faction)}
                alt=""
                size="xs"
                tintClassName="bg-current"
              />
              <span>{faction}</span>
            </button>
          );
        })}

        <div className="relative min-w-[140px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={rewardQuery}
            onChange={(e) => setInvasionRewardQuery(e.target.value)}
            placeholder={
              language === "pt" ? "Filtrar recompensa..." : "Filter reward..."
            }
            aria-label={
              language === "pt"
                ? "Filtrar invasões por recompensa"
                : "Filter invasions by reward"
            }
            className="h-8 w-full rounded-lg border border-input bg-card/80 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="xs"
            onClick={resetInvasionFilters}
            className="text-muted-foreground"
          >
            <FilterX className="size-3.5" />
            {copy.clearFilters}
          </Button>
        )}
      </div>

      {filteredInvasions.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            {copy.empty.invasionsTitle}
          </p>
          <Button variant="outline" size="xs" onClick={resetInvasionFilters}>
            {copy.clearFilters}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {/* High-Value Invasions highlighted at the top */}
          {valuable.length > 0 ? (
            valuable.map(({ invasion, matches }) =>
              renderInvasionCard(invasion, matches),
            )
          ) : (
            <p className="rounded-xl border border-dashed border-border/70 bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              {copy.invasions.noValuable}
            </p>
          )}

          {/* Common Invasions collapsed by default behind toggle */}
          {common.length > 0 && (
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCommon((prev) => !prev)}
                aria-expanded={commonExpanded}
                className="w-full justify-between"
              >
                <span>
                  {commonExpanded
                    ? copy.invasions.hideCommon
                    : copy.invasions.showCommon}{" "}
                  ({common.length})
                </span>
                {commonExpanded ? (
                  <ChevronUp className="size-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="size-4" aria-hidden="true" />
                )}
              </Button>

              {commonExpanded && (
                <div className="flex flex-col gap-2.5">
                  {common.map((invasion) => renderInvasionCard(invasion))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
