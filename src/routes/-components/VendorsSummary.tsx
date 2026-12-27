import { useState } from "react";
import { ChevronDown, Crown, MapPin, Sparkles, Store, Swords } from "lucide-react";
import {
  Countdown,
  GameIcon,
  SectionCard,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  SteelPath as SteelPathType,
  VaultTrader,
  VoidTrader as VoidTraderType,
} from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { getNodeInfo } from "@/utils/getNodeInfo";
import { isUmbraFormaReward } from "./SteelPath";
import { extractFeaturedPrimes } from "./Varzia";
import type { BaseSectionProps } from "./section.types";

interface VendorsSummaryProps extends BaseSectionProps {
  voidTrader: VoidTraderType | null;
  steelPath: SteelPathType | null;
  vaultTrader: VaultTrader | null;
}

/**
 * Compact combined Vendors block (Baro Ki'Teer + Teshin + Varzia) designed
 * for the Live view sidebar with zero wasted space when Baro is away.
 */
export function VendorsSummary({
  voidTrader,
  steelPath,
  vaultTrader,
  language,
  compact,
  ...sectionProps
}: VendorsSummaryProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";
  const [baroExpanded, setBaroExpanded] = useState(false);

  const hasAny = Boolean(voidTrader || steelPath || vaultTrader);
  const { name: relayName } = getNodeInfo(voidTrader?.location);
  const teshinReward = steelPath?.currentReward;
  const isUmbra = isUmbraFormaReward(teshinReward?.name);
  const varziaPrimes = extractFeaturedPrimes(vaultTrader).slice(0, 4);

  return (
    <SectionCard
      id="section-vendors"
      title={isPt ? "Vendedores" : "Vendors"}
      icon={<Store className="size-4" aria-hidden="true" />}
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !hasAny}
      emptyTitle={isPt ? "Vendedores indisponíveis" : "Vendors unavailable"}
      emptyDescription={copy.baro.unavailable}
      skeleton={
        <div className="space-y-2">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      }
      {...sectionProps}
    >
      <div className="flex flex-col gap-2">
        {/* Baro Ki'Teer compact row */}
        {voidTrader && (
          <div
            className={cn(
              "rounded-lg bg-surface-elevated/50 px-3 py-2",
              voidTrader.isActive && "border border-gold/35 bg-gold/8",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <GameIcon
                  src={WARFRAME_ICONS.activities.baro}
                  alt="Baro Ki'Teer"
                  size="sm"
                  tintClassName={voidTrader.isActive ? "bg-gold" : "bg-muted-foreground"}
                  fallbackIcon={Sparkles}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-foreground">
                      Baro Ki'Teer
                    </span>
                    <StatusBadge
                      label={
                        voidTrader.isActive ? copy.baro.active : copy.baro.away
                      }
                      tone={voidTrader.isActive ? "active" : "away"}
                      className="h-4 px-1.5 py-0 text-[10px]"
                    />
                  </div>
                  <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                    <MapPin className="size-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{relayName}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Countdown
                  target={
                    voidTrader.isActive
                      ? voidTrader.expiry
                      : voidTrader.activation
                  }
                  prefix={
                    voidTrader.isActive
                      ? copy.baro.leavesIn
                      : copy.baro.arrivesIn
                  }
                  language={language}
                  size="sm"
                  showSeconds={false}
                />
                {voidTrader.isActive && voidTrader.inventory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setBaroExpanded((prev) => !prev)}
                    aria-expanded={baroExpanded}
                    aria-label={copy.baro.inventory}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform duration-150",
                        baroExpanded && "rotate-180",
                      )}
                    />
                  </button>
                )}
              </div>
            </div>

            {baroExpanded && voidTrader.inventory.length > 0 && (
              <ScrollArea className="mt-2 max-h-[200px] border-t border-border/50 pt-2">
                <ul className="space-y-1 pr-1 text-xs">
                  {voidTrader.inventory.map((item) => (
                    <li
                      key={item.uniqueName ?? item.item}
                      className="flex items-center justify-between gap-2 rounded px-1.5 py-1 hover:bg-card/60"
                    >
                      <span className="truncate text-foreground">
                        {item.item ?? item.uniqueName}
                      </span>
                      {typeof item.ducats === "number" && (
                        <span className="shrink-0 font-mono text-[11px] text-gold tabular-nums">
                          {item.ducats}d
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            )}
          </div>
        )}

        {/* Teshin (Steel Path Honors) compact row */}
        {steelPath && teshinReward && (
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated/50 px-3 py-2",
              isUmbra && "border border-gold/45 bg-gold/10",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <GameIcon
                src={WARFRAME_ICONS.activities.steelPath}
                alt="Teshin"
                size="sm"
                tintClassName="bg-gold"
                fallbackIcon={Swords}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {teshinReward.name}
                  </span>
                  {isUmbra && (
                    <Badge variant="gold" className="h-4 px-1.5 py-0 text-[10px]">
                      Umbra!
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Teshin
                  {typeof teshinReward.cost === "number"
                    ? ` · ${teshinReward.cost} ${copy.steelEssence}`
                    : ""}
                </p>
              </div>
            </div>

            <Countdown
              target={steelPath.expiry}
              language={language}
              size="sm"
              showSeconds={false}
            />
          </div>
        )}

        {/* Varzia (Prime Resurgence) 1-line summary */}
        {vaultTrader && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated/40 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <Crown
                className="size-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">
                  Varzia{" "}
                  {varziaPrimes.length > 0 && (
                    <span className="font-normal text-muted-foreground">
                      · {varziaPrimes.join(", ")}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Countdown
              target={vaultTrader.expiry}
              language={language}
              size="sm"
              showSeconds={false}
            />
          </div>
        )}
      </div>
    </SectionCard>
  );
}
