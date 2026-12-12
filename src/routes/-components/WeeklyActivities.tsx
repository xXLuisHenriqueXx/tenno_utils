import { CheckSquare, MapPin } from "lucide-react";
import { GameIcon, SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { useWeeklyActivities } from "@/hooks/useWeeklyActivities";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import type { BaseSectionProps } from "./section.types";

type WeeklyActivitiesProps = BaseSectionProps;

export function WeeklyActivities({
  language,
  compact,
  ...sectionProps
}: WeeklyActivitiesProps) {
  const copy = getUiCopy(language);
  const {
    activities,
    completedIds,
    completedCount,
    totalCount,
    completionPercentage,
    toggleActivity,
  } = useWeeklyActivities();

  return (
    <SectionCard
      id="section-weekly-activities"
      title={copy.sections.weeklyActivities}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.weekly}
          alt={copy.sections.weeklyActivities}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={CheckSquare}
        />
      }
      badge={
        <Badge variant="highlight" className="tabular-nums">
          {completedCount}/{totalCount}
        </Badge>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      <Progress value={completionPercentage}>
        <ProgressLabel>
          {completedCount}/{totalCount} {copy.completed}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      <div
        className={cn(
          "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3",
          compact && "gap-1.5",
        )}
      >
        {activities.map((activity) => {
          const checked = completedIds.includes(activity.id);

          return (
            <label
              key={activity.id}
              className={cn(
                "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-border/80 transition-colors",
                compact ? "p-2.5" : "p-3",
                checked
                  ? "bg-muted/50 opacity-75"
                  : "bg-surface-elevated/55 hover:border-primary/30 hover:bg-surface-elevated",
              )}
            >
              <Checkbox
                checked={checked}
                onCheckedChange={() => toggleActivity(activity.id)}
                aria-label={activity.title}
                className="mt-0.5"
              />

              <div className="min-w-0 flex-1 space-y-0.5">
                <p
                  className={cn(
                    "truncate text-sm font-medium text-foreground",
                    checked && "text-muted-foreground line-through",
                  )}
                >
                  {activity.title}
                </p>

                {!compact && (
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {activity.description}
                  </p>
                )}

                <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground/80">
                  <MapPin className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{activity.location}</span>
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">{copy.weekly.resetNote}</p>
    </SectionCard>
  );
}

export default WeeklyActivities;
