import { useMemo, useState } from "react";
import { Check, Dna, Filter, Search } from "lucide-react";
import { SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HELMINTH_WARFRAMES } from "@/data/helminth";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import type { BaseSectionProps } from "./section.types";

type HelminthChecklistProps = BaseSectionProps;

export function HelminthChecklist({
  language,
  compact,
  ...sectionProps
}: HelminthChecklistProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const subsumedIds = useTennoProfileStore((s) => s.subsumedWarframes);
  const toggleSubsumedWarframe = useTennoProfileStore(
    (s) => s.toggleSubsumedWarframe,
  );

  const [query, setQuery] = useState("");
  const [pendingOnly, setPendingOnly] = useState(false);

  const subsumedSet = useMemo(() => new Set(subsumedIds), [subsumedIds]);
  const totalCount = HELMINTH_WARFRAMES.length;
  const completedCount = subsumedSet.size;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELMINTH_WARFRAMES.filter((wf) => {
      if (pendingOnly && subsumedSet.has(wf.id)) return false;
      if (!q) return true;
      return (
        wf.name.toLowerCase().includes(q) ||
        wf.ability.toLowerCase().includes(q)
      );
    });
  }, [query, pendingOnly, subsumedSet]);

  return (
    <SectionCard
      id="section-helminth"
      title={copy.sections.helminth}
      icon={<Dna className="size-4" aria-hidden="true" />}
      badge={
        <Badge variant="highlight" className="tabular-nums">
          {completedCount}/{totalCount}
        </Badge>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      <Progress value={percentage}>
        <ProgressLabel>
          {completedCount}/{totalCount}{" "}
          {isPt ? "subsumidos" : "subsumed"}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      {/* Search + Pending Only Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[160px] flex-1">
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
            className="h-8 w-full rounded-lg border border-input bg-card/80 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        <button
          type="button"
          onClick={() => setPendingOnly((prev) => !prev)}
          aria-pressed={pendingOnly}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
            pendingOnly
              ? "border-primary/50 bg-primary/15 text-primary"
              : "border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Filter className="size-3" aria-hidden="true" />
          <span>
            {isPt ? "Mostrar apenas pendentes" : "Pending only"}
          </span>
        </button>
      </div>

      {/* Warframe Grid */}
      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-5 text-center text-xs text-muted-foreground">
          {pendingOnly && completedCount === totalCount
            ? isPt
              ? "Todos os Warframes base já foram subsumidos!"
              : "All base Warframes have been subsumed!"
            : isPt
              ? "Nenhum Warframe encontrado com esse filtro."
              : "No Warframes match your filter."}
        </p>
      ) : (
        <ScrollArea className="max-h-[320px] pr-2">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {filtered.map((wf) => {
              const subsumed = subsumedSet.has(wf.id);
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => toggleSubsumedWarframe(wf.id)}
                  aria-pressed={subsumed}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    subsumed
                      ? "border-success/35 bg-success/10 text-foreground"
                      : "border-border/80 bg-surface-elevated/50 text-foreground hover:border-primary/35 hover:bg-surface-elevated",
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-xs font-semibold",
                        subsumed && "text-success",
                      )}
                    >
                      {wf.name}
                    </p>
                    {!compact && (
                      <p className="truncate text-[10px] text-muted-foreground">
                        {wf.ability}
                      </p>
                    )}
                  </div>
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full border",
                      subsumed
                        ? "border-success bg-success text-background"
                        : "border-border bg-card/70",
                    )}
                  >
                    {subsumed && <Check className="size-2.5 stroke-[3]" />}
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
