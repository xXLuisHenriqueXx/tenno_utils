import { useMemo, useState } from "react";
import { Crown, MapPin, Search, Sparkles } from "lucide-react";
import {
  Countdown,
  SectionCard,
  SectionCountBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { VaultTrader } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { getNodeInfo } from "@/utils/getNodeInfo";
import type { BaseSectionProps } from "./section.types";

interface VarziaProps extends BaseSectionProps {
  data: VaultTrader | null;
}

export function extractFeaturedPrimes(data: VaultTrader | null): string[] {
  if (!data) return [];
  const seen = new Set<string>();
  const primes: string[] = [];

  for (const entry of data.inventory) {
    const label = (entry.item ?? "").trim();
    if (!label) continue;
    // Match Warframe / Weapon Prime items (excluding relics/packs/bundles)
    if (
      /\bprime\b/i.test(label) &&
      !/\b(relic|relíquia|pack|pacote|bundle|dual|syandana|armor|armadura|sugatra|glyph|sigil|noggle|ephemera|avatar)\b/i.test(
        label,
      )
    ) {
      const normalized = label.replace(/\s+(blueprint|diagrama|chassis|chassi|neuroptics|neurovisor|systems|sistemas|barrel|receiver|stock|blade|handle|link|gauntlet|set)$/i, "").trim();
      const key = normalized.toLowerCase();
      if (normalized && !seen.has(key)) {
        seen.add(key);
        primes.push(normalized);
      }
    }
  }

  return primes;
}

export function Varzia({
  data,
  language,
  compact,
  ...sectionProps
}: VarziaProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";
  const [search, setSearch] = useState("");

  const featuredPrimes = useMemo(() => extractFeaturedPrimes(data), [data]);
  const inventory = useMemo(() => data?.inventory ?? [], [data?.inventory]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inventory.slice(0, 24);
    return inventory.filter((item) =>
      (item.item ?? item.uniqueName ?? "").toLowerCase().includes(q),
    );
  }, [inventory, search]);

  const { name: relayName, planet } = getNodeInfo(data?.location);

  return (
    <SectionCard
      id="section-varzia"
      title={copy.sections.varzia}
      icon={<Crown className="size-4 text-gold" aria-hidden="true" />}
      badge={
        featuredPrimes.length > 0 ? (
          <SectionCountBadge count={featuredPrimes.length} />
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.sections.varzia}
      emptyDescription={
        isPt
          ? "Dados da Prime Resurgence (Varzia) indisponíveis na API no momento."
          : "Prime Resurgence (Varzia) data is currently unavailable from the API."
      }
      skeleton={<Skeleton className="h-32 w-full rounded-xl" />}
      {...sectionProps}
    >
      {data && (
        <div className="flex flex-col gap-3">
          {/* Header Banner with Countdown */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/30 bg-gold/6 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {data.character ?? "Varzia"}
              </p>
              <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                <MapPin className="size-3 shrink-0 text-gold" aria-hidden="true" />
                <span className="truncate">
                  {relayName}
                  {planet !== "Unknown planet" ? ` · ${planet}` : ""}
                </span>
              </p>
            </div>

            <Countdown
              target={data.expiry}
              prefix={isPt ? "Próxima rotação" : "Next rotation"}
              language={language}
              size="sm"
              showSeconds={false}
            />
          </div>

          {/* Unvaulted Primes Highlight */}
          {featuredPrimes.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-gold">
                <Sparkles className="size-3" aria-hidden="true" />
                <span>
                  {isPt ? "Fora do Vault agora" : "Unvaulted right now"}
                </span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {featuredPrimes.slice(0, 12).map((prime) => (
                  <Badge key={prime} variant="gold" className="text-[11px]">
                    {prime}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Optional Searchable Inventory */}
          {!compact && inventory.length > 0 && (
            <div className="space-y-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isPt
                      ? `Filtrar ${inventory.length} itens da Varzia...`
                      : `Filter ${inventory.length} Varzia items...`
                  }
                  aria-label={isPt ? "Filtrar itens da Varzia" : "Filter Varzia items"}
                  className="h-8 w-full rounded-lg border border-input bg-card/80 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
                />
              </div>

              <ScrollArea className="max-h-[200px] pr-2">
                <div className="flex flex-wrap gap-1.5">
                  {filteredItems.map((entry, idx) => (
                    <Badge
                      key={`${entry.uniqueName ?? entry.item ?? idx}-${idx}`}
                      variant="outline"
                      className="text-[11px]"
                    >
                      {entry.item ?? entry.uniqueName}
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
