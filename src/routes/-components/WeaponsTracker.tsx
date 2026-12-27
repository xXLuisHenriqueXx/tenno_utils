import { useDeferredValue, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Crosshair,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useWeaponsCatalog } from "@/lib/api/useCatalog";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useWeaponsStore } from "@/stores/weapons.store";
import type { WeaponCatalogEntry, WeaponCategory } from "@/utils/weaponsCatalog";
import type { BaseSectionProps } from "./section.types";

type CategoryFilter = "all" | WeaponCategory;
type StatusFilter = "pending" | "inProgress" | "farmed" | "all";

const PAGE_SIZE = 40;

type WeaponsTrackerProps = BaseSectionProps;

function WeaponsSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="h-4 w-full rounded-full" />
      <Skeleton className="h-8 w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function getCategoryBadgeVariant(category: WeaponCategory) {
  switch (category) {
    case "Primary":
      return "cyan" as const;
    case "Secondary":
      return "gold" as const;
    case "Melee":
      return "highlight" as const;
  }
}

export function WeaponsTracker({
  language,
  compact,
  ...sectionProps
}: WeaponsTrackerProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const { weapons, isLoading, isError, error, refetch, isFetching } =
    useWeaponsCatalog();
  const progressMap = useWeaponsStore((s) => s.progress);
  const toggleWeaponPart = useWeaponsStore((s) => s.toggleWeaponPart);
  const toggleWeaponCompleted = useWeaponsStore((s) => s.toggleWeaponCompleted);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const toggleExpanded = (weaponId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(weaponId)) {
        next.delete(weaponId);
      } else {
        next.add(weaponId);
      }
      return next;
    });
  };

  const stats = useMemo(() => {
    const byCategory: Record<
      WeaponCategory,
      { total: number; farmed: number; pending: number }
    > = {
      Primary: { total: 0, farmed: 0, pending: 0 },
      Secondary: { total: 0, farmed: 0, pending: 0 },
      Melee: { total: 0, farmed: 0, pending: 0 },
    };

    let totalFarmed = 0;
    let totalInProgress = 0;

    for (const weapon of weapons) {
      const entry = progressMap[weapon.id];
      const isFarmed = Boolean(entry?.completed);
      const hasParts = (entry?.ownedParts.length ?? 0) > 0;

      const catStats = byCategory[weapon.category];
      catStats.total += 1;
      if (isFarmed) {
        catStats.farmed += 1;
        totalFarmed += 1;
      } else {
        catStats.pending += 1;
        if (hasParts) totalInProgress += 1;
      }
    }

    const total = weapons.length;
    const totalPending = total - totalFarmed;
    const percent = total > 0 ? Math.round((totalFarmed / total) * 100) : 0;

    return {
      total,
      totalFarmed,
      totalPending,
      totalInProgress,
      percent,
      byCategory,
    };
  }, [weapons, progressMap]);

  const filteredWeapons = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return weapons.filter((weapon) => {
      if (categoryFilter !== "all" && weapon.category !== categoryFilter) {
        return false;
      }

      const entry = progressMap[weapon.id];
      const isFarmed = Boolean(entry?.completed);
      const ownedCount = entry?.ownedParts.length ?? 0;

      if (statusFilter === "pending" && isFarmed) return false;
      if (statusFilter === "farmed" && !isFarmed) return false;
      if (statusFilter === "inProgress" && (isFarmed || ownedCount === 0)) {
        return false;
      }

      if (!q) return true;
      return (
        weapon.name.toLowerCase().includes(q) ||
        (weapon.weaponType?.toLowerCase().includes(q) ?? false) ||
        weapon.parts.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [weapons, categoryFilter, statusFilter, deferredQuery, progressMap]);

  const displayedWeapons = useMemo(
    () => filteredWeapons.slice(0, visibleLimit),
    [filteredWeapons, visibleLimit],
  );
  const hasMore = filteredWeapons.length > displayedWeapons.length;

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategoryFilter(next);
    setVisibleLimit(PAGE_SIZE);
  };

  const handleStatusChange = (next: StatusFilter) => {
    setStatusFilter(next);
    setVisibleLimit(PAGE_SIZE);
  };

  const renderWeaponCard = (weapon: WeaponCatalogEntry) => {
    const entry = progressMap[weapon.id];
    const isFarmed = Boolean(entry?.completed);
    const ownedSet = new Set(entry?.ownedParts ?? []);
    const allPartIds = weapon.parts.map((p) => p.id);
    const ownedCount = isFarmed
      ? weapon.parts.length
      : weapon.parts.filter((p) => ownedSet.has(p.id)).length;
    const expanded = expandedIds.has(weapon.id);

    return (
      <div
        key={weapon.id}
        className={cn(
          "flex flex-col rounded-xl border border-border/80 transition-colors",
          isFarmed
            ? "border-success/30 bg-success/8 opacity-75"
            : ownedCount > 0
              ? "border-gold/40 bg-gold/6"
              : "bg-surface-elevated/55 hover:border-primary/30",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            compact ? "px-2.5 py-2" : "px-3 py-2.5",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Checkbox
              checked={isFarmed}
              onCheckedChange={() =>
                toggleWeaponCompleted(weapon.id, allPartIds)
              }
              aria-label={
                isPt
                  ? `Marcar ${weapon.name} como farmada`
                  : `Mark ${weapon.name} as farmed`
              }
            />

            <button
              type="button"
              onClick={() => toggleExpanded(weapon.id)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
              aria-expanded={expanded}
            >
              <span
                className={cn(
                  "truncate text-xs font-semibold text-foreground sm:text-sm",
                  isFarmed && "text-success line-through",
                )}
              >
                {weapon.name}
              </span>
              <Badge
                variant={getCategoryBadgeVariant(weapon.category)}
                className="h-4 shrink-0 px-1.5 py-0 text-[10px]"
              >
                {weapon.category}
              </Badge>
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggleExpanded(weapon.id)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? isPt
                  ? `Recolher partes de ${weapon.name}`
                  : `Collapse ${weapon.name} parts`
                : isPt
                  ? `Ver partes de ${weapon.name}`
                  : `Expand ${weapon.name} parts`
            }
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-mono text-muted-foreground transition-colors hover:bg-muted hover:text-foreground tabular-nums"
          >
            <span>
              {ownedCount}/{weapon.parts.length}{" "}
              {isPt ? "partes" : "parts"}
            </span>
            {expanded ? (
              <ChevronDown className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Expanded individual parts checklist */}
        {expanded && (
          <div className="border-t border-border/60 bg-card/55 px-3 py-2">
            <ul className="flex flex-col gap-1.5">
              {weapon.parts.map((part) => {
                const owned = isFarmed || ownedSet.has(part.id);
                return (
                  <li key={part.id} className="flex items-start gap-2 text-xs">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2">
                      <Checkbox
                        checked={owned}
                        onCheckedChange={() =>
                          toggleWeaponPart(weapon.id, part.id, allPartIds)
                        }
                        aria-label={`${weapon.name} — ${part.name}`}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "text-foreground",
                            owned && "text-muted-foreground line-through",
                          )}
                        >
                          {part.count > 1 ? `${part.count}× ` : ""}
                          {part.name}
                        </span>
                        {part.dropHint && (
                          <p className="flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                            <MapPin
                              className="size-2.5 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span className="truncate">{part.dropHint}</span>
                          </p>
                        )}
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <SectionCard
      id="section-weapons-tracker"
      title={copy.sections.weaponsTracker}
      icon={<Crosshair className="size-4" aria-hidden="true" />}
      badge={
        stats.total > 0 ? (
          <Badge variant="highlight" className="tabular-nums">
            {stats.totalFarmed}/{stats.total}
          </Badge>
        ) : undefined
      }
      language={language}
      compact={compact}
      isLoading={isLoading}
      isError={isError}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
      isRetrying={isFetching}
      skeleton={<WeaponsSkeleton />}
      {...sectionProps}
    >
      {/* Overall Progress Bar + Per-Category Summary */}
      <Progress value={stats.percent}>
        <ProgressLabel>
          {stats.totalFarmed}/{stats.total}{" "}
          {isPt ? "farmadas" : "farmed"}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      {/* Category Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={isPt ? "Filtrar categoria de arma" : "Filter weapon category"}
        >
          {(
            [
              {
                id: "all" as const,
                label: isPt ? "Todas" : "All",
                badge: `${stats.totalPending}/${stats.total}`,
              },
              {
                id: "Primary" as const,
                label: "Primary",
                badge: `${stats.byCategory.Primary.pending}/${stats.byCategory.Primary.total}`,
              },
              {
                id: "Secondary" as const,
                label: "Secondary",
                badge: `${stats.byCategory.Secondary.pending}/${stats.byCategory.Secondary.total}`,
              },
              {
                id: "Melee" as const,
                label: "Melee",
                badge: `${stats.byCategory.Melee.pending}/${stats.byCategory.Melee.total}`,
              },
            ] as const
          ).map((chip) => {
            const active = categoryFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleCategoryChange(chip.id)}
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <span>{chip.label}</span>
                <span className="text-[10px] opacity-75 tabular-nums">
                  {chip.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Real-time Search */}
        <div className="relative min-w-[160px] flex-1 sm:max-w-[240px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder={
              isPt ? "Buscar arma ou parte..." : "Search weapon or part..."
            }
            aria-label={isPt ? "Buscar armas comuns" : "Search common weapons"}
            className="h-8 w-full rounded-lg border border-input bg-card/80 pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={isPt ? "Limpar busca" : "Clear search"}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Status Filter Chips */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label={isPt ? "Filtrar status da arma" : "Filter weapon status"}
      >
        {(
          [
            {
              id: "pending" as const,
              label: isPt ? "Pendentes" : "Pending",
              count: stats.totalPending,
            },
            {
              id: "inProgress" as const,
              label: isPt ? "Em Progresso" : "In Progress",
              count: stats.totalInProgress,
            },
            {
              id: "farmed" as const,
              label: isPt ? "Farmadas" : "Farmed",
              count: stats.totalFarmed,
            },
            {
              id: "all" as const,
              label: isPt ? "Todas" : "All",
              count: stats.total,
            },
          ] as const
        ).map((chip) => {
          const active = statusFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleStatusChange(chip.id)}
              aria-pressed={active}
              className={cn(
                "inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                active
                  ? "border-gold/55 bg-gold/18 text-gold"
                  : "border-border/80 bg-card/60 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <span>{chip.label}</span>
              <span className="text-[10px] opacity-75 tabular-nums">
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Weapons Grid + Incremental Pagination */}
      {displayedWeapons.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-5 text-center text-xs text-muted-foreground">
          {isPt
            ? "Nenhuma arma encontrada com os filtros selecionados."
            : "No weapons match your current filter selection."}
        </p>
      ) : (
        <ScrollArea
          className={cn("pr-1", compact ? "max-h-[300px]" : "max-h-[420px]")}
        >
          <div className="flex flex-col gap-2 pr-1 pb-1.5">
            <div className="grid grid-cols-1 gap-2 @xl/card:grid-cols-2">
              {displayedWeapons.map(renderWeaponCard)}
            </div>

            {hasMore && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="w-full"
              >
                {isPt
                  ? `Carregar mais (${filteredWeapons.length - displayedWeapons.length} restantes)`
                  : `Load more (${filteredWeapons.length - displayedWeapons.length} remaining)`}
              </Button>
            )}
          </div>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
