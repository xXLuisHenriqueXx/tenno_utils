import { Flame } from "lucide-react";
import {
  Countdown,
  ItemRow,
  RewardList,
  SectionCard,
  SectionCountBadge,
} from "@/components/domain";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { ConstructionProgress, WorldEvent } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import type { BaseSectionProps } from "./section.types";

interface EventsProps extends BaseSectionProps {
  events: WorldEvent[];
  construction: ConstructionProgress | null;
}

export function Events({
  events,
  construction,
  language,
  compact,
  ...sectionProps
}: EventsProps) {
  const copy = getUiCopy(language);
  const hasContent = events.length > 0 || construction !== null;

  return (
    <SectionCard
      id="section-events"
      title={copy.sections.events}
      icon={<Flame className="size-4" aria-hidden="true" />}
      badge={
        events.length > 0 ? (
          <SectionCountBadge count={events.length} />
        ) : undefined
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !hasContent}
      emptyIcon={<Flame className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.eventsTitle}
      emptyDescription={copy.empty.eventsDesc}
      skeleton={<Skeleton className="h-28 w-full rounded-xl" />}
      {...sectionProps}
    >
      {events.length > 0 && (
        <div className="flex flex-col gap-2">
          {events.map((event) => {
            const hasHealth =
              typeof event.health === "number" && !Number.isNaN(event.health);

            return (
              <div key={event.id ?? event.description} className="space-y-2">
                <ItemRow
                  compact={compact}
                  title={event.description ?? copy.sections.events}
                  subtitle={event.tooltip ?? event.node}
                  meta={
                    event.rewards.length > 0 ? (
                      <RewardList
                        reward={event.rewards[0]}
                        language={language}
                        className="pt-1"
                      />
                    ) : undefined
                  }
                  trailing={
                    <Countdown
                      target={event.expiry}
                      language={language}
                      size="sm"
                      showSeconds={false}
                    />
                  }
                />
                {hasHealth && (
                  <Progress value={Math.round(event.health!)}>
                    <ProgressLabel>{event.scoreLocTag ?? copy.progress}</ProgressLabel>
                    <ProgressValue />
                  </Progress>
                )}
              </div>
            );
          })}
        </div>
      )}

      {construction && (
        <div className="space-y-2.5 rounded-xl border border-border/80 bg-surface-elevated/50 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {copy.events.construction}
          </p>
          <Progress
            value={Math.min(100, Math.round(construction.fomorianProgress))}
            indicatorClassName="bg-warning"
          >
            <ProgressLabel>{copy.events.fomorian}</ProgressLabel>
            <ProgressValue />
          </Progress>
          <Progress
            value={Math.min(100, Math.round(construction.razorbackProgress))}
            indicatorClassName="bg-cyan"
          >
            <ProgressLabel>{copy.events.razorback}</ProgressLabel>
            <ProgressValue />
          </Progress>
        </div>
      )}
    </SectionCard>
  );
}
