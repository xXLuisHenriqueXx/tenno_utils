import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Radio, RotateCcw, Sparkles } from "lucide-react";
import {
  Countdown,
  SectionCard,
  SectionCountBadge,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  NightwaveChallenge,
  Nightwave as NightwaveType,
} from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useEconomyStore } from "@/stores/economy.store";
import type { BaseSectionProps } from "./section.types";

interface NightwaveProps extends BaseSectionProps {
  data: NightwaveType | null;
}

interface ScoreGroup {
  reputation: number;
  labelPt: string;
  labelEn: string;
  tone: "elite" | "info" | "cold";
  items: NightwaveChallenge[];
}

function NightwaveSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-9 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}

export function Nightwave({
  data,
  language,
  compact,
  ...sectionProps
}: NightwaveProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";
  const locale = isPt ? "pt-BR" : "en-US";

  const [hideCompleted, setHideCompleted] = useState(false);

  const completedIds = useEconomyStore((s) => s.completedNightwaveIds);
  const syncNightwaveWeek = useEconomyStore((s) => s.syncNightwaveWeek);
  const toggleNightwaveChallenge = useEconomyStore(
    (s) => s.toggleNightwaveChallenge,
  );
  const clearNightwaveCompleted = useEconomyStore(
    (s) => s.clearNightwaveCompleted,
  );

  useEffect(() => {
    syncNightwaveWeek();
  }, [syncNightwaveWeek]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const challenges = useMemo(() => {
    const raw = data?.activeChallenges ?? [];
    return [...raw].sort((a, b) => b.reputation - a.reputation);
  }, [data?.activeChallenges]);

  const groups = useMemo<ScoreGroup[]>(() => {
    const elite: NightwaveChallenge[] = [];
    const weekly: NightwaveChallenge[] = [];
    const daily: NightwaveChallenge[] = [];

    for (const challenge of challenges) {
      const id = challenge.id ?? challenge.title;
      if (hideCompleted && completedSet.has(id)) continue;

      if (challenge.reputation >= 7000 || challenge.isElite) {
        elite.push(challenge);
      } else if (challenge.reputation >= 4500 || !challenge.isDaily) {
        weekly.push(challenge);
      } else {
        daily.push(challenge);
      }
    }

    const result: ScoreGroup[] = [];
    if (elite.length > 0) {
      result.push({
        reputation: 7000,
        labelPt: "Elite (7.000)",
        labelEn: "Elite (7,000)",
        tone: "elite",
        items: elite,
      });
    }
    if (weekly.length > 0) {
      result.push({
        reputation: 4500,
        labelPt: "Semanal (4.500)",
        labelEn: "Weekly (4,500)",
        tone: "info",
        items: weekly,
      });
    }
    if (daily.length > 0) {
      result.push({
        reputation: 1000,
        labelPt: "Diário (1.000)",
        labelEn: "Daily (1,000)",
        tone: "cold",
        items: daily,
      });
    }
    return result;
  }, [challenges, hideCompleted, completedSet]);

  const doneCount = challenges.filter((c) =>
    completedSet.has(c.id ?? c.title),
  ).length;

  return (
    <SectionCard
      id="section-nightwave"
      title={copy.sections.nightwave}
      icon={<Radio className="size-4" aria-hidden="true" />}
      badge={
        challenges.length > 0 ? (
          <div className="flex items-center gap-1">
            {doneCount > 0 && (
              <Badge variant="success" className="px-2 py-0 text-[11px] tabular-nums">
                {doneCount}/{challenges.length}
              </Badge>
            )}
            <SectionCountBadge count={challenges.length} />
          </div>
        ) : undefined
      }
      actions={
        challenges.length > 0 ? (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant={hideCompleted ? "default" : "ghost"}
              size="icon-xs"
              onClick={() => setHideCompleted((prev) => !prev)}
              aria-pressed={hideCompleted}
              aria-label={
                hideCompleted
                  ? isPt
                    ? "Mostrar concluídos"
                    : "Show completed"
                  : isPt
                    ? "Esconder concluídos"
                    : "Hide completed"
              }
              title={
                hideCompleted
                  ? isPt
                    ? "Mostrando apenas pendentes"
                    : "Showing pending only"
                  : isPt
                    ? "Esconder concluídos"
                    : "Hide completed"
              }
            >
              {hideCompleted ? (
                <EyeOff className="size-3" />
              ) : (
                <Eye className="size-3" />
              )}
            </Button>
            {doneCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => clearNightwaveCompleted()}
                aria-label={isPt ? "Limpar marcações" : "Clear completed"}
                title={isPt ? "Limpar marcações" : "Clear completed"}
              >
                <RotateCcw className="size-3" />
              </Button>
            )}
          </div>
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={
        !sectionProps.isLoading &&
        !sectionProps.isError &&
        challenges.length === 0
      }
      emptyIcon={<Radio className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.nightwaveTitle}
      emptyDescription={copy.empty.nightwaveDesc}
      skeleton={<NightwaveSkeleton />}
      {...sectionProps}
    >
      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-5 text-center text-xs text-muted-foreground">
          {isPt
            ? "Todos os desafios visíveis do Nightwave estão concluídos!"
            : "All visible Nightwave acts are completed!"}
        </p>
      ) : (
        <ScrollArea className="max-h-[400px] pr-2">
          <div className="flex flex-col gap-3">
            {groups.map((group) => (
              <div key={group.reputation} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={isPt ? group.labelPt : group.labelEn}
                    tone={group.tone}
                  />
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {group.items.length}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {group.items.map((challenge) => {
                    const id = challenge.id ?? challenge.title;
                    const checked = completedSet.has(id);

                    return (
                      <label
                        key={id}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/80 transition-colors",
                          compact ? "p-2" : "p-2.5",
                          checked
                            ? "bg-muted/45 opacity-70"
                            : "bg-surface-elevated/55 hover:border-primary/30",
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleNightwaveChallenge(id)}
                          aria-label={challenge.title}
                          className="mt-0.5"
                        />

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p
                              className={cn(
                                "truncate text-xs font-semibold text-foreground sm:text-sm",
                                checked && "text-muted-foreground line-through",
                              )}
                            >
                              {challenge.title}
                            </p>
                            <div className="flex shrink-0 items-center gap-1">
                              <Badge
                                variant="gold"
                                className="gap-1 px-1.5 py-0 text-[10px] tabular-nums"
                              >
                                <Sparkles className="size-2.5" aria-hidden="true" />
                                {challenge.reputation.toLocaleString(locale)}
                              </Badge>
                              <Countdown
                                target={challenge.expiry}
                                language={language}
                                size="sm"
                                showSeconds={false}
                              />
                            </div>
                          </div>
                          {!compact && challenge.desc && (
                            <p className="line-clamp-2 text-[11px] text-muted-foreground">
                              {challenge.desc}
                            </p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </SectionCard>
  );
}
