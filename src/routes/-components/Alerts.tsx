import { Bell, ShieldAlert } from "lucide-react";
import {
  Countdown,
  FactionBadge,
  GameIcon,
  ItemRow,
  RewardList,
  SectionCard,
  SectionCountBadge,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Alert } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import {
  resolveFactionIcon,
  resolveMissionTypeIcon,
} from "@/lib/icons";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { getNodeInfo } from "@/utils/getNodeInfo";
import type { BaseSectionProps } from "./section.types";

interface AlertsProps extends BaseSectionProps {
  data: Alert[];
}

function AlertsSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

export function Alerts({
  data,
  language,
  compact,
  ...sectionProps
}: AlertsProps) {
  const copy = getUiCopy(language);

  return (
    <SectionCard
      id="section-alerts"
      title={copy.sections.alerts}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.alert}
          alt={copy.sections.alerts}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={Bell}
        />
      }
      badge={<SectionCountBadge count={data.length} />}
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && data.length === 0}
      emptyIcon={<ShieldAlert className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.alertsTitle}
      emptyDescription={copy.empty.alertsDesc}
      skeleton={<AlertsSkeleton />}
      {...sectionProps}
    >
      <div className="flex flex-col gap-2">
        {data.map((alert) => {
          const { name, planet } = getNodeInfo(
            alert.mission?.node ?? alert.mission?.nodeKey,
          );
          const faction =
            alert.mission?.faction ?? alert.mission?.factionKey ?? copy.unknown;
          const factionKey = alert.mission?.factionKey ?? faction;
          const missionType =
            alert.mission?.type ??
            alert.mission?.missionType ??
            alert.mission?.typeKey;
          const MissionIcon = resolveMissionTypeIcon(
            alert.mission?.typeKey ?? alert.mission?.missionTypeKey ?? missionType,
          );
          const reward = alert.reward ?? alert.mission?.reward;

          return (
            <ItemRow
              key={alert.id ?? `${name}-${alert.expiry}`}
              compact={compact}
              leading={
                <GameIcon
                  src={resolveFactionIcon(factionKey)}
                  alt={faction}
                  size="lg"
                  tintClassName="bg-foreground"
                />
              }
              title={name}
              subtitle={planet}
              meta={
                <>
                  {missionType && (
                    <Badge variant="outline" className="gap-1">
                      <MissionIcon className="size-3 text-primary" aria-hidden="true" />
                      {missionType}
                    </Badge>
                  )}
                  <FactionBadge faction={faction} factionKey={factionKey} />
                  {alert.mission?.minEnemyLevel != null && (
                    <Badge variant="secondary">
                      {copy.level} {alert.mission.minEnemyLevel}
                      {alert.mission.maxEnemyLevel != null &&
                        `–${alert.mission.maxEnemyLevel}`}
                    </Badge>
                  )}
                  <RewardList reward={reward} language={language} className="w-full pt-1" />
                </>
              }
              trailing={
                <Countdown
                  target={alert.expiry}
                  language={language}
                  size="sm"
                />
              }
            />
          );
        })}
      </div>
    </SectionCard>
  );
}
