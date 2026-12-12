import { Crosshair } from "lucide-react";
import { GameIcon, SectionCard } from "@/components/domain";
import { Skeleton } from "@/components/ui/skeleton";
import type { Sortie as SortieType } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { BossMissionsCard } from "./BossMissionsCard";
import type { BaseSectionProps } from "./section.types";

interface SortieProps extends BaseSectionProps {
  data: SortieType | null;
}

function SortieSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}

export function Sortie({
  data,
  language,
  compact,
  ...sectionProps
}: SortieProps) {
  const copy = getUiCopy(language);
  const missions = data
    ? data.variants.length > 0
      ? data.variants
      : data.missions
    : [];

  return (
    <SectionCard
      id="section-sortie"
      title={copy.sections.sortie}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.sortie}
          alt={copy.sections.sortie}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={Crosshair}
        />
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyTitle={copy.empty.sortieTitle}
      emptyDescription={copy.empty.sortieDesc}
      skeleton={<SortieSkeleton />}
      {...sectionProps}
    >
      {data && (
        <BossMissionsCard
          boss={data.boss ?? copy.sections.sortie}
          faction={data.faction ?? data.factionKey ?? copy.unknown}
          factionKey={data.factionKey}
          expiry={data.expiry}
          missions={missions}
          compact={compact}
          language={language}
        />
      )}
    </SectionCard>
  );
}
