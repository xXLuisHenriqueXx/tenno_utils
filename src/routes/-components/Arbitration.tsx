import { Shield } from "lucide-react";
import {
  Countdown,
  FactionBadge,
  GameIcon,
  ItemRow,
  SectionCard,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Arbitration as ArbitrationType } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import {
  resolveFactionIcon,
  resolveMissionTypeIcon,
} from "@/lib/icons";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { getNodeInfo } from "@/utils/getNodeInfo";
import type { BaseSectionProps } from "./section.types";

interface ArbitrationProps extends BaseSectionProps {
  data: ArbitrationType | null;
}

export function Arbitration({
  data,
  language,
  compact,
  ...sectionProps
}: ArbitrationProps) {
  const copy = getUiCopy(language);
  const { name, planet } = getNodeInfo(data?.node ?? data?.nodeKey);
  const faction = data?.enemy ?? data?.enemyKey ?? copy.unknown;
  const factionKey = data?.enemyKey ?? faction;
  const missionType = data?.type ?? data?.typeKey ?? copy.unknown;
  const MissionIcon = resolveMissionTypeIcon(data?.typeKey ?? missionType);

  return (
    <SectionCard
      id="section-arbitration"
      title={copy.sections.arbitration}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.arbitration}
          alt={copy.sections.arbitration}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={Shield}
        />
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && !data}
      emptyIcon={<Shield className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.arbitrationTitle}
      emptyDescription={copy.empty.arbitrationDesc}
      skeleton={<Skeleton className="h-20 w-full rounded-xl" />}
      {...sectionProps}
    >
      {data && (
        <ItemRow
          compact={compact}
          leading={
            <GameIcon
              src={resolveFactionIcon(factionKey)}
              alt={faction}
              size="lg"
              tintClassName="bg-primary"
            />
          }
          title={name}
          subtitle={planet}
          meta={
            <>
              <Badge variant="highlight" className="gap-1">
                <MissionIcon className="size-3" aria-hidden="true" />
                {missionType}
              </Badge>
              <FactionBadge faction={faction} factionKey={factionKey} />
            </>
          }
          trailing={<Countdown target={data.expiry} language={language} size="sm" />}
        />
      )}
    </SectionCard>
  );
}
