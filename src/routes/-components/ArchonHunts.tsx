import { Skull } from "lucide-react";
import { GameIcon, SectionCard } from "@/components/domain";
import { Skeleton } from "@/components/ui/skeleton";
import type { ArchonHunt } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { BossMissionsCard } from "./BossMissionsCard";
import type { BaseSectionProps } from "./section.types";

interface ArchonHuntsProps extends BaseSectionProps {
  data: ArchonHunt | null;
}

function ArchonSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-14 w-full rounded-xl" />
    </div>
  );
}

export function ArchonHunts({
  data,
  language,
  compact,
  ...sectionProps
}: ArchonHuntsProps) {
  const copy = getUiCopy(language);
  const missions = data
    ? data.missions.length > 0
      ? data.missions
      : data.variants
    : [];

  return (
    <SectionCard
      id="section-archon-hunt"
      title={copy.sections.archonHunt}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.factions.Narmer}
          alt={copy.sections.archonHunt}
          size="sm"
          tintClassName="bg-gold"
          fallbackIcon={Skull}
        />
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.empty.archonTitle}
      emptyDescription={copy.empty.archonDesc}
      skeleton={<ArchonSkeleton />}
      {...sectionProps}
    >
      {data && (
        <BossMissionsCard
          boss={data.boss ?? copy.sections.archonHunt}
          faction={data.faction ?? data.factionKey ?? "Narmer"}
          factionKey={data.factionKey ?? "Narmer"}
          expiry={data.expiry}
          missions={missions}
          compact={compact}
          language={language}
        />
      )}
    </SectionCard>
  );
}
