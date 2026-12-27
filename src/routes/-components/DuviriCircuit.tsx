import { useMemo } from "react";
import {
  Calendar,
  Compass,
  Flame,
  Moon,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Target,
} from "lucide-react";
import {
  Countdown,
  CycleProgressBar,
  SectionCard,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  findWishlistMatchingIncarnons,
  getIncarnonSchedule,
} from "@/data/incarnon-rotations";
import type { DuviriCycle } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import type { BaseSectionProps } from "./section.types";

interface DuviriCircuitProps extends BaseSectionProps {
  data: DuviriCycle | null;
}

function getMoodVisual(state?: string) {
  const lower = (state ?? "").toLowerCase();
  if (lower === "joy") {
    return { tone: "day" as const, icon: <Sun className="size-3" /> };
  }
  if (lower === "anger") {
    return { tone: "warm" as const, icon: <Flame className="size-3" /> };
  }
  if (lower === "envy") {
    return { tone: "cold" as const, icon: <Snowflake className="size-3" /> };
  }
  if (lower === "sorrow" || lower === "fear") {
    return { tone: "night" as const, icon: <Moon className="size-3" /> };
  }
  return { tone: "info" as const, icon: <Compass className="size-3" /> };
}

export function DuviriCircuit({
  data,
  language,
  compact,
  ...sectionProps
}: DuviriCircuitProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";
  const wishlist = useTennoProfileStore((s) => s.wishlist);

  const activeGoalTitles = useMemo(
    () => wishlist.filter((g) => !g.archived).map((g) => g.title),
    [wishlist],
  );

  const incarnonSchedule = useMemo(() => getIncarnonSchedule(Date.now(), 3), []);

  const currentMatches = useMemo(
    () =>
      findWishlistMatchingIncarnons(
        incarnonSchedule.current.week.weapons,
        activeGoalTitles,
      ),
    [incarnonSchedule.current.week.weapons, activeGoalTitles],
  );

  const normalChoice = data?.choices.find((entry) => {
    const key = `${entry.category ?? ""} ${entry.categoryKey ?? ""}`.toLowerCase();
    return key.includes("normal");
  });

  const hardChoice = data?.choices.find((entry) => {
    const key = `${entry.category ?? ""} ${entry.categoryKey ?? ""}`.toLowerCase();
    return key.includes("hard") || key.includes("steel");
  });

  const visual = getMoodVisual(data?.state);
  const locale = isPt ? "pt-BR" : "en-US";

  const formatShortDate = (date: Date) =>
    date.toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    });

  return (
    <SectionCard
      id="section-duviri-circuit"
      title={copy.sections.duviriCircuit}
      icon={<Compass className="size-4" aria-hidden="true" />}
      badge={
        <div className="flex items-center gap-1">
          {data?.state && (
            <StatusBadge
              label={data.state}
              tone={visual.tone}
              icon={visual.icon}
            />
          )}
          <Badge variant="gold" className="font-mono text-[10px]">
            {isPt ? "Sem." : "Wk"} {incarnonSchedule.current.week.letter}
          </Badge>
        </div>
      }
      language={language}
      compact={compact}
      isEmpty={false}
      skeleton={<Skeleton className="h-32 w-full rounded-xl" />}
      {...sectionProps}
    >
      <div className={cn("flex flex-col gap-3", compact && "gap-2")}>
        {/* Current Spiral Banner (if API returned Duviri cycle) */}
        {data && (
          <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-surface-elevated/60 px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {copy.duviri.spiralMood}:
                </span>
                <StatusBadge
                  label={data.state ?? copy.unknown}
                  tone={visual.tone}
                  icon={visual.icon}
                />
              </div>
              <Countdown
                target={data.expiry}
                language={language}
                size="sm"
              />
            </div>
            <CycleProgressBar
              cycleId="duviri"
              state={data.state}
              activation={data.activation}
              expiry={data.expiry}
              tone={visual.tone}
            />
          </div>
        )}

        {/* Normal Circuit Warframes from API if present */}
        {normalChoice && normalChoice.choices.length > 0 && (
          <div className="space-y-1.5 rounded-xl border border-cyan/25 bg-cyan/5 p-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-cyan">
              <Sparkles className="size-3" aria-hidden="true" />
              <span>{copy.duviri.normalCircuit}</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {normalChoice.choices.map((choice) => (
                <Badge key={choice} variant="cyan" className="text-[11px]">
                  {choice}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Deterministic Steel Path Incarnon Genesis Calendar (Current Week) */}
        <div
          className={cn(
            "space-y-2 rounded-xl border border-gold/35 bg-gold/6 p-2.5",
            currentMatches.length > 0 && "border-gold/70 bg-gold/12",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gold">
              <Swords className="size-3" aria-hidden="true" />
              <span>
                {copy.duviri.steelPathCircuit} ·{" "}
                {isPt ? "Semana" : "Week"} {incarnonSchedule.current.week.letter}
              </span>
            </p>
            {currentMatches.length > 0 && (
              <Badge variant="gold" className="gap-1 text-[10px] font-semibold">
                <Target className="size-2.5" aria-hidden="true" />
                <span>Wishlist</span>
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(hardChoice && hardChoice.choices.length > 0
              ? hardChoice.choices
              : incarnonSchedule.current.week.weapons
            ).map((weapon) => {
              const matched = findWishlistMatchingIncarnons(
                [weapon],
                activeGoalTitles,
              ).length > 0;
              return (
                <Badge
                  key={weapon}
                  variant={matched ? "success" : "gold"}
                  className={cn("text-[11px]", matched && "font-semibold")}
                >
                  {matched && <Target className="size-2.5" aria-hidden="true" />}
                  {weapon}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Upcoming 3 Weeks Incarnon Timeline */}
        {!compact && (
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Calendar className="size-3" aria-hidden="true" />
              <span>
                {isPt ? "Próximas semanas Incarnon" : "Upcoming Incarnon weeks"}
              </span>
            </p>

            <div className="grid grid-cols-1 gap-1.5">
              {incarnonSchedule.upcoming.map((entry, idx) => {
                const matches = findWishlistMatchingIncarnons(
                  entry.week.weapons,
                  activeGoalTitles,
                );
                return (
                  <div
                    key={entry.week.letter}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-card/60 px-2.5 py-1.5 text-xs",
                      matches.length > 0 && "border-gold/50 bg-gold/8",
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {isPt ? `Sem. ${entry.week.letter}` : `Wk ${entry.week.letter}`}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        +{idx + 1}w ({formatShortDate(entry.startsAt)})
                      </span>
                      {matches.length > 0 && (
                        <Badge variant="gold" className="gap-1 text-[10px]">
                          <Target className="size-2.5" aria-hidden="true" />
                          <span>{isPt ? "Na Wishlist" : "Wishlist"}</span>
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-foreground">
                      {entry.week.weapons.map((w, wIdx) => {
                        const isMatch = matches.includes(w);
                        return (
                          <span key={w}>
                            {wIdx > 0 ? ", " : ""}
                            <span
                              className={cn(
                                isMatch && "font-semibold text-gold",
                              )}
                            >
                              {w}
                            </span>
                          </span>
                        );
                      })}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
