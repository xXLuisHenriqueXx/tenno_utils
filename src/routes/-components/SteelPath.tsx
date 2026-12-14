import { Sparkles, Star, Swords } from "lucide-react";
import {
  Countdown,
  GameIcon,
  ItemRow,
  SectionCard,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { SteelPath as SteelPathType } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { resolveRewardImage } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { usePreferencesStore } from "@/stores/preferences.store";
import type { BaseSectionProps } from "./section.types";

interface SteelPathProps extends BaseSectionProps {
  data: SteelPathType | null;
}

export function isUmbraFormaReward(name?: string): boolean {
  return Boolean(name && /umbra\s*forma/i.test(name));
}

export function SteelPath({
  data,
  language,
  compact,
  ...sectionProps
}: SteelPathProps) {
  const copy = getUiCopy(language);
  const favorites = usePreferencesStore((s) => s.favorites);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);

  const reward = data?.currentReward;
  const rewardImage = resolveRewardImage({
    thumbnail: reward?.thumbnail,
    name: reward?.name,
  });

  const isUmbra = isUmbraFormaReward(reward?.name);

  const watched = reward?.name
    ? favorites.some((fav) =>
        reward.name.toLowerCase().includes(fav.toLowerCase()),
      )
    : false;

  const upcomingRotation = data
    ? data.rotation
        .filter((entry) => entry.name !== reward?.name)
        .slice(0, 3)
    : [];

  return (
    <SectionCard
      id="section-steel-path"
      title={copy.sections.steelPath}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.steelPath}
          alt={copy.sections.steelPath}
          size="sm"
          tintClassName="bg-gold"
          fallbackIcon={Swords}
        />
      }
      badge={
        isUmbra ? (
          <Badge variant="gold" className="gap-1 font-semibold">
            <Sparkles className="size-3" aria-hidden="true" />
            <span>{copy.steelPath.umbraHighlight}</span>
          </Badge>
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.empty.steelPathTitle}
      emptyDescription={copy.empty.steelPathDesc}
      skeleton={<Skeleton className="h-24 w-full rounded-xl" />}
      {...sectionProps}
    >
      {data && reward && (
        <div className="flex flex-col gap-3">
          <ItemRow
            compact={compact}
            highlighted={watched || isUmbra}
            leading={
              <GameIcon
                src={rewardImage}
                alt={reward.name}
                size="xl"
                fallbackIcon={Swords}
              />
            }
            title={reward.name}
            subtitle={copy.steelPath.weeklyOffer}
            meta={
              <>
                {typeof reward.cost === "number" && (
                  <Badge variant="gold" className="gap-1 tabular-nums">
                    <GameIcon
                      src={WARFRAME_ICONS.currencies.SteelEssence}
                      alt={copy.steelEssence}
                      size="xs"
                    />
                    <span>{reward.cost.toLocaleString()}</span>
                  </Badge>
                )}
                {isUmbra && (
                  <Badge variant="gold" className="gap-1">
                    <Sparkles className="size-3" aria-hidden="true" />
                    <span>Umbra</span>
                  </Badge>
                )}
              </>
            }
            trailing={
              <div className="flex items-center gap-1.5">
                <Countdown
                  target={data.expiry}
                  language={language}
                  size="sm"
                  showSeconds={false}
                />
                <button
                  type="button"
                  onClick={() => toggleFavorite(reward.name)}
                  aria-label={watched ? copy.unpinFavorite : copy.pinFavorite}
                  aria-pressed={watched}
                  className={cn(
                    "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted",
                    watched
                      ? "text-gold"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Star className={cn("size-4", watched && "fill-current")} />
                </button>
              </div>
            }
          />

          {upcomingRotation.length > 0 && !compact && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {copy.steelPath.nextRotation}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {upcomingRotation.map((entry) => (
                  <Badge
                    key={entry.name}
                    variant={isUmbraFormaReward(entry.name) ? "gold" : "outline"}
                    className="text-[11px]"
                  >
                    {entry.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
