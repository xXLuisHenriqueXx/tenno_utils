import { Compass, Flame, Moon, Snowflake, Sparkles, Sun, Swords } from "lucide-react";
import {
  Countdown,
  CycleProgressBar,
  SectionCard,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { DuviriCycle } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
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

  const normalChoice = data?.choices.find((entry) => {
    const key = `${entry.category ?? ""} ${entry.categoryKey ?? ""}`.toLowerCase();
    return key.includes("normal");
  });

  const hardChoice = data?.choices.find((entry) => {
    const key = `${entry.category ?? ""} ${entry.categoryKey ?? ""}`.toLowerCase();
    return key.includes("hard") || key.includes("steel");
  });

  const visual = getMoodVisual(data?.state);

  return (
    <SectionCard
      id="section-duviri-circuit"
      title={copy.sections.duviriCircuit}
      icon={<Compass className="size-4" aria-hidden="true" />}
      badge={
        data?.state ? (
          <StatusBadge
            label={data.state}
            tone={visual.tone}
            icon={visual.icon}
          />
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.sections.duviriCircuit}
      emptyDescription={copy.duviri.noChoices}
      skeleton={<Skeleton className="h-32 w-full rounded-xl" />}
      {...sectionProps}
    >
      {data && (
        <div className={cn("flex flex-col gap-3", compact && "gap-2")}>
          {/* Current Spiral Banner */}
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

          {/* Circuit Rotations */}
          {normalChoice || hardChoice ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {normalChoice && normalChoice.choices.length > 0 && (
                <div className="space-y-1.5 rounded-xl border border-cyan/25 bg-cyan/5 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-cyan">
                    <Sparkles className="size-3" aria-hidden="true" />
                    <span>{copy.duviri.normalCircuit}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {normalChoice.choices.map((choice) => (
                      <Badge
                        key={choice}
                        variant="cyan"
                        className="text-[11px]"
                      >
                        {choice}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {hardChoice && hardChoice.choices.length > 0 && (
                <div className="space-y-1.5 rounded-xl border border-gold/30 bg-gold/6 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gold">
                    <Swords className="size-3" aria-hidden="true" />
                    <span>{copy.duviri.steelPathCircuit}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {hardChoice.choices.map((choice) => (
                      <Badge
                        key={choice}
                        variant="gold"
                        className="text-[11px]"
                      >
                        {choice}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              {copy.duviri.noChoices}
            </p>
          )}
        </div>
      )}
    </SectionCard>
  );
}
