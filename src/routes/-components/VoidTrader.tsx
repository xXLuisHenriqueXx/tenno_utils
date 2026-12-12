import { useMemo, useState } from "react";
import { MapPin, Search, Sparkles, Star } from "lucide-react";
import {
  Countdown,
  EmptyState,
  GameIcon,
  ItemRow,
  SectionCard,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { VoidTrader as VoidTraderType } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { usePreferencesStore } from "@/stores/preferences.store";
import { getNodeInfo } from "@/utils/getNodeInfo";
import type { BaseSectionProps } from "./section.types";

interface VoidTraderProps extends BaseSectionProps {
  data: VoidTraderType | null;
}

function VoidTraderSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 rounded-xl" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3.5 w-48" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

export function VoidTrader({
  data,
  language,
  compact,
  ...sectionProps
}: VoidTraderProps) {
  const copy = getUiCopy(language);
  const [search, setSearch] = useState("");
  const favorites = usePreferencesStore((s) => s.favorites);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);

  const inventory = data?.inventory ?? [];

  const filteredInventory = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return inventory;
    return inventory.filter((item) =>
      (item.item ?? item.uniqueName ?? "").toLowerCase().includes(query),
    );
  }, [inventory, search]);

  const isFavoriteMatch = (name: string) =>
    favorites.some((fav) => name.toLowerCase().includes(fav.toLowerCase()));

  const { name: relayName, planet } = getNodeInfo(data?.location);

  return (
    <SectionCard
      id="section-void-trader"
      title={copy.sections.voidTrader}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.baro}
          alt="Baro Ki'Teer"
          size="sm"
          tintClassName="bg-gold"
          fallbackIcon={Sparkles}
        />
      }
      badge={
        data ? (
          <StatusBadge
            label={data.isActive ? copy.baro.active : copy.baro.away}
            tone={data.isActive ? "active" : "away"}
          />
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.sections.voidTrader}
      emptyDescription={copy.baro.unavailable}
      skeleton={<VoidTraderSkeleton />}
      {...sectionProps}
    >
      {data && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/25 bg-gold/6 p-3">
            <div className="flex min-w-0 items-center gap-3">
              <GameIcon
                src={WARFRAME_ICONS.activities.baroPortrait}
                alt={data.character ?? "Baro Ki'Teer"}
                size="xl"
                className="rounded-xl border border-gold/30 bg-card/60 p-0.5"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {data.character ?? "Baro Ki'Teer"}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <MapPin className="size-3 shrink-0 text-gold" aria-hidden="true" />
                  <span className="truncate">
                    {relayName}
                    {planet !== "Unknown planet" ? ` · ${planet}` : ""}
                  </span>
                </p>
              </div>
            </div>

            <Countdown
              target={data.isActive ? data.expiry : data.activation}
              prefix={data.isActive ? copy.baro.leavesIn : copy.baro.arrivesIn}
              language={language}
              showSeconds={false}
            />
          </div>

          {!data.isActive || inventory.length === 0 ? (
            <EmptyState
              icon={
                <GameIcon
                  src={WARFRAME_ICONS.activities.baro}
                  alt="Baro Ki'Teer"
                  size="md"
                  tintClassName="bg-gold"
                />
              }
              title={copy.baro.awayMessage}
              description={`${copy.baro.awayNext} ${relayName} (${planet})`}
              action={
                <Countdown
                  target={data.activation}
                  prefix={copy.baro.arrivesIn}
                  language={language}
                  showSeconds={false}
                />
              }
            />
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {copy.baro.inventory} ({filteredInventory.length}/{inventory.length})
                </span>
                <div className="relative w-full sm:w-52">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      language === "pt" ? "Filtrar itens..." : "Filter items..."
                    }
                    aria-label={
                      language === "pt"
                        ? "Filtrar inventário do Baro"
                        : "Filter Baro inventory"
                    }
                    className="h-8 w-full rounded-lg border border-input bg-card/80 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                  />
                </div>
              </div>

              <ScrollArea className="max-h-[340px] pr-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {filteredInventory.map((item) => {
                    const label =
                      item.item ?? item.uniqueName ?? copy.unknown;
                    const watched = isFavoriteMatch(label);

                    return (
                      <ItemRow
                        key={item.uniqueName ?? label}
                        compact={compact}
                        highlighted={watched}
                        title={label}
                        meta={
                          <>
                            {typeof item.ducats === "number" && (
                              <Badge variant="gold" className="gap-1">
                                <GameIcon
                                  src={WARFRAME_ICONS.currencies.Ducats}
                                  alt={copy.ducats}
                                  size="xs"
                                />
                                <span>{item.ducats.toLocaleString()}</span>
                              </Badge>
                            )}
                            {typeof item.credits === "number" && (
                              <Badge variant="outline" className="gap-1">
                                <GameIcon
                                  src={WARFRAME_ICONS.currencies.Credits}
                                  alt={copy.credits}
                                  size="xs"
                                />
                                <span>{item.credits.toLocaleString()}</span>
                              </Badge>
                            )}
                          </>
                        }
                        trailing={
                          <button
                            type="button"
                            onClick={() => toggleFavorite(label)}
                            aria-label={
                              watched ? copy.unpinFavorite : copy.pinFavorite
                            }
                            aria-pressed={watched}
                            className={cn(
                              "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted",
                              watched
                                ? "text-gold"
                                : "text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <Star
                              className={cn("size-4", watched && "fill-current")}
                            />
                          </button>
                        }
                      />
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          )}
        </>
      )}
    </SectionCard>
  );
}
