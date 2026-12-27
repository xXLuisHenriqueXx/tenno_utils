import { useDeferredValue, useMemo, useState } from "react";
import { Check, Dna, Search, X } from "lucide-react";
import { SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useHelminthCatalog } from "@/lib/api/useCatalog";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import type { BaseSectionProps } from "./section.types";

type HelminthStatusFilter = "all" | "pending" | "consumed";

type HelminthChecklistProps = BaseSectionProps;

export function HelminthChecklist({
  language,
  compact,
  ...sectionProps
}: HelminthChecklistProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const { warframes } = useHelminthCatalog();
  const subsumedIds = useTennoProfileStore((s) => s.subsumedWarframes);
  const toggleSubsumedWarframe = useTennoProfileStore(
    (s) => s.toggleSubsumedWarframe,
  );

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [statusFilter, setStatusFilter] = useState<HelminthStatusFilter>("all");

  const subsumedSet = useMemo(() => new Set(subsumedIds), [subsumedIds]);
  const totalCount = warframes.length;
  const consumedCount = useMemo(
    () => warframes.filter((wf) => subsumedSet.has(wf.id)).length,
    [warframes, subsumedSet],
  );
  const pendingCount = totalCount - consumedCount;
  const percentage =
    totalCount > 0 ? Math.round((consumedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return warframes.filter((wf) => {
      const isConsumed = subsumedSet.has(wf.id);
      if (statusFilter === "pending" && isConsumed) return false;
      if (statusFilter === "consumed" && !isConsumed) return false;
      if (!q) return true;
      return (
        wf.name.toLowerCase().includes(q) ||
        (wf.ability?.toLowerCase().includes(q) ?? false) ||
        (wf.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [warframes, deferredQuery, statusFilter, subsumedSet]);

  const statusChips: Array<{
    id: HelminthStatusFilter;
    label: string;
    count: number;
  }> = [
    { id: "all", label: isPt ? "Todos" : "All", count: totalCount },
    { id: "pending", label: isPt ? "Pendentes" : "Pending", count: pendingCount },
    {
      id: "consumed",
      label: isPt ? "Consumidos" : "Subsumed",
      count: consumedCount,
    },
  ];

  return (
    <SectionCard
      id="section-helminth"
      title={copy.sections.helminth}
      icon={<Dna className="size-4" aria-hidden="true" />}
      badge={
        <Badge variant="highlight" className="tabular-nums">
          {consumedCount}/{totalCount}
        </Badge>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      <Progress value={percentage}>
        <ProgressLabel>
          {consumedCount}/{totalCount}{" "}
          {isPt ? "consumidos" : "subsumed"}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      {/* Combinable Status Filter Chips + Real-time Search */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={isPt ? "Filtrar status do Helminth" : "Filter Helminth status"}
        >
          {statusChips.map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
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
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[160px] flex-1 sm:max-w-[240px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isPt
                ? "Buscar Warframe ou habilidade..."
                : "Search Warframe or ability..."
            }
            aria-label={
              isPt ? "Buscar no Helminth" : "Search Helminth warframes"
            }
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

      {/* Warframe Grid with Fixed Internal Scroll */}
      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-5 text-center text-xs text-muted-foreground">
          {statusFilter === "pending" && pendingCount === 0
            ? isPt
              ? "Todos os Warframes comuns já foram consumidos no Helminth!"
              : "All base Warframes have been subsumed!"
            : isPt
              ? "Nenhum Warframe encontrado com esse filtro."
              : "No Warframes match your filter."}
        </p>
      ) : (
        <ScrollArea
          className={cn("pr-1", compact ? "max-h-[260px]" : "max-h-[340px]")}
        >
          <div className="grid grid-cols-1 gap-1.5 pr-1 pb-1 @sm/card:grid-cols-2 @xl/card:grid-cols-3">
            {filtered.map((wf) => {
              const consumed = subsumedSet.has(wf.id);
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => toggleSubsumedWarframe(wf.id)}
                  aria-pressed={consumed}
                  title={wf.description}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    consumed
                      ? "border-success/30 bg-success/8 py-1.5 opacity-65 hover:opacity-90"
                      : "border-border/80 bg-surface-elevated/55 py-2 hover:border-primary/40 hover:bg-surface-elevated",
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-xs font-semibold text-foreground",
                        consumed && "text-success line-through",
                      )}
                    >
                      {wf.name}
                    </p>
                    {!compact && !consumed && wf.ability && (
                      <p className="truncate text-[10px] text-muted-foreground">
                        {wf.ability}
                      </p>
                    )}
                  </div>
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full border",
                      consumed
                        ? "border-success bg-success text-background"
                        : "border-border bg-card/70",
                    )}
                  >
                    {consumed && <Check className="size-2.5 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
