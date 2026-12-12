import { useMemo, useState } from "react";
import { Radio, Sparkles } from "lucide-react";
import {
  Countdown,
  ItemRow,
  SectionCard,
  SectionCountBadge,
  StatusBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Nightwave as NightwaveType } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { BaseSectionProps } from "./section.types";

type NightwaveFilter = "all" | "daily" | "weekly" | "elite";

interface NightwaveProps extends BaseSectionProps {
  data: NightwaveType | null;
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
  const [filter, setFilter] = useState<NightwaveFilter>("all");

  const challenges = useMemo(() => {
    const raw = data?.activeChallenges ?? [];
    return [...raw].sort((a, b) => b.reputation - a.reputation);
  }, [data?.activeChallenges]);

  const filtered = useMemo(() => {
    if (filter === "all") return challenges;
    if (filter === "daily") return challenges.filter((c) => c.isDaily);
    if (filter === "elite") return challenges.filter((c) => c.isElite);
    return challenges.filter((c) => !c.isDaily && !c.isElite);
  }, [challenges, filter]);

  return (
    <SectionCard
      id="section-nightwave"
      title={copy.sections.nightwave}
      icon={<Radio className="size-4" aria-hidden="true" />}
      badge={
        challenges.length > 0 ? (
          <SectionCountBadge count={filtered.length} />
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
      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as NightwaveFilter)}
      >
        <TabsList>
          <TabsTrigger value="all">{copy.all}</TabsTrigger>
          <TabsTrigger value="daily">{copy.nightwave.daily}</TabsTrigger>
          <TabsTrigger value="weekly">{copy.nightwave.weekly}</TabsTrigger>
          <TabsTrigger value="elite">{copy.nightwave.elite}</TabsTrigger>
        </TabsList>
      </Tabs>

      <ScrollArea className={cn(filtered.length > 5 && "max-h-[360px] pr-2")}>
        <div className="flex flex-col gap-2">
          {filtered.map((challenge) => {
            const tierLabel = challenge.isDaily
              ? copy.nightwave.daily
              : challenge.isElite
                ? copy.nightwave.elite
                : copy.nightwave.weekly;
            const tierTone = challenge.isElite
              ? "elite"
              : challenge.isDaily
                ? "cold"
                : "info";

            return (
              <ItemRow
                key={challenge.id ?? challenge.title}
                compact={compact}
                title={challenge.title}
                subtitle={challenge.desc}
                meta={
                  <>
                    <StatusBadge label={tierLabel} tone={tierTone} />
                    <Badge variant="gold" className="gap-1 tabular-nums">
                      <Sparkles className="size-3" aria-hidden="true" />
                      {challenge.reputation.toLocaleString()}
                    </Badge>
                  </>
                }
                trailing={
                  <Countdown
                    target={challenge.expiry}
                    language={language}
                    size="sm"
                    showSeconds={false}
                  />
                }
              />
            );
          })}
        </div>
      </ScrollArea>
    </SectionCard>
  );
}
