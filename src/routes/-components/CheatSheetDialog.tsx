import { BookOpen, Gem, Shield, Swords } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ARCHON_SHARD_FUSIONS,
  BASE_ARCHON_SHARDS,
  FACTION_ELEMENTAL_WEAKNESSES,
} from "@/data/cheat-sheet";
import type { SupportedLanguage } from "@/lib/api/config";
import { cn } from "@/lib/utils";

interface CheatSheetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: SupportedLanguage;
}

export function CheatSheetDialog({
  open,
  onOpenChange,
  language,
}: CheatSheetDialogProps) {
  const isPt = language === "pt";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="size-4 text-gold" aria-hidden="true" />
            <span>
              {isPt ? "Cheat Sheet Rápido — Warframe" : "Quick Cheat Sheet — Warframe"}
            </span>
          </DialogTitle>
          <DialogDescription>
            {isPt
              ? "Referência rápida pós-rework de dano e fusão de Archon Shards sem precisar dar Alt+Tab."
              : "Post-rework elemental weaknesses and Archon Shard fusions without Alt+Tabbing."}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="elements" className="flex min-h-0 flex-1 flex-col gap-3">
          <TabsList>
            <TabsTrigger value="elements">
              <Swords className="size-3.5" aria-hidden="true" />
              <span>{isPt ? "Fraquezas Elementais" : "Elemental Weaknesses"}</span>
            </TabsTrigger>
            <TabsTrigger value="shards">
              <Gem className="size-3.5" aria-hidden="true" />
              <span>{isPt ? "Archon Shards" : "Archon Shards"}</span>
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="max-h-[56dvh] pr-2">
            {/* Elemental Weaknesses Tab */}
            <TabsContent value="elements" className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FACTION_ELEMENTAL_WEAKNESSES.map((faction) => {
                  const weaknesses = isPt
                    ? faction.weaknessesPt
                    : faction.weaknessesEn;
                  const resistances = isPt
                    ? faction.resistancesPt
                    : faction.resistancesEn;

                  return (
                    <div
                      key={faction.id}
                      className={cn(
                        "flex flex-col gap-2 rounded-xl border p-3",
                        faction.accentClass,
                      )}
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {isPt ? faction.namePt : faction.nameEn}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-success">
                          1.5×
                        </span>
                        {weaknesses.map((w) => (
                          <Badge
                            key={w}
                            variant="success"
                            className="px-2 py-0 text-[11px]"
                          >
                            {w}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="flex items-center gap-0.5 text-[11px] font-medium text-danger">
                          <Shield className="size-2.5" aria-hidden="true" />
                          0.5×
                        </span>
                        {resistances.length > 0 ? (
                          resistances.map((r) => (
                            <Badge
                              key={r}
                              variant="danger"
                              className="px-2 py-0 text-[11px]"
                            >
                              {r}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            {isPt ? "Nenhuma" : "None"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            {/* Archon Shard Fusion Tab */}
            <TabsContent value="shards" className="space-y-3">
              <div className="space-y-2">
                {ARCHON_SHARD_FUSIONS.map((fusion) => {
                  const recipe = isPt ? fusion.recipePt : fusion.recipeEn;
                  const highlights = isPt
                    ? fusion.highlightsPt
                    : fusion.highlightsEn;

                  return (
                    <div
                      key={fusion.id}
                      className="space-y-2 rounded-xl border border-border/80 bg-surface-elevated/55 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: fusion.colors[0] }}
                            />
                            {recipe[0]}
                          </span>
                          <span className="text-muted-foreground">+</span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: fusion.colors[1] }}
                            />
                            {recipe[1]}
                          </span>
                          <span className="text-muted-foreground">=</span>
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <span
                              className="size-3.5 rounded-full ring-2 ring-white/20"
                              style={{ backgroundColor: fusion.colors[2] }}
                            />
                            {isPt ? fusion.namePt : fusion.nameEn}
                          </span>
                        </div>
                      </div>

                      <ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
                        {highlights.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {BASE_ARCHON_SHARDS.map((shard) => (
                  <div
                    key={shard.id}
                    className="space-y-1 rounded-xl border border-border/70 bg-card/60 p-2.5"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: shard.color }}
                      />
                      <span>{isPt ? shard.namePt : shard.nameEn}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {isPt ? shard.summaryPt : shard.summaryEn}
                    </p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        {/* Discreet keyboard shortcuts legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
          <span className="font-medium text-foreground">
            {isPt ? "Atalhos globais:" : "Global shortcuts:"}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">1-3</kbd>{" "}
              {isPt ? "Abas" : "Views"}
            </span>
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">G</kbd>{" "}
              Gameplay
            </span>
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">/</kbd>{" "}
              {isPt ? "Busca" : "Search"}
            </span>
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">?</kbd>{" "}
              Cheat Sheet
            </span>
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">M</kbd>{" "}
              Mute
            </span>
            <span>
              <kbd className="rounded border border-border px-1 font-mono text-[10px]">Esc</kbd>{" "}
              {isPt ? "Fechar" : "Close"}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
