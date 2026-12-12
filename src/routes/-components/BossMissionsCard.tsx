import { Info } from "lucide-react";
import {
  Countdown,
  FactionBadge,
  GameIcon,
  ItemRow,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { SupportedLanguage } from "@/lib/api/config";
import type { Mission } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import {
  resolveFactionIcon,
  resolveMissionTypeIcon,
} from "@/lib/icons";
import { getNodeInfo } from "@/utils/getNodeInfo";

interface BossMissionsCardProps {
  boss: string;
  faction: string;
  factionKey?: string;
  expiry?: string;
  missions: Mission[];
  compact: boolean;
  language: SupportedLanguage;
}

export function BossMissionsCard({
  boss,
  faction,
  factionKey,
  expiry,
  missions,
  compact,
  language,
}: BossMissionsCardProps) {
  const copy = getUiCopy(language);
  const icon = resolveFactionIcon(factionKey ?? faction);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-elevated/60 p-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <GameIcon
            src={icon}
            alt={faction}
            size="lg"
            tintClassName="bg-primary"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {boss}
            </p>
            <FactionBadge faction={faction} factionKey={factionKey} className="mt-1" />
          </div>
        </div>

        <Countdown target={expiry} language={language} showSeconds={false} />
      </div>

      <ol className="flex flex-col gap-2">
        {missions.map((mission, index) => {
          const { name, planet } = getNodeInfo(mission.node ?? mission.nodeKey);
          const missionType =
            mission.type ??
            mission.missionType ??
            mission.typeKey ??
            mission.missionTypeKey ??
            `${copy.mission} ${index + 1}`;
          const missionKey =
            mission.typeKey ?? mission.missionTypeKey ?? missionType;
          const MissionIcon = resolveMissionTypeIcon(missionKey);

          return (
            <li key={`${mission.nodeKey ?? mission.node ?? index}-${index}`}>
              <ItemRow
                compact={compact}
                leading={
                  <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-card text-xs font-bold text-primary tabular-nums">
                    {index + 1}
                  </span>
                }
                title={
                  <span className="inline-flex items-center gap-1.5">
                    <MissionIcon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{missionType}</span>
                  </span>
                }
                subtitle={`${planet} · ${name}`}
                meta={
                  mission.modifier ? (
                    <span className="inline-flex items-center gap-1 text-xs text-warning">
                      <span>{mission.modifier}</span>
                      {mission.modifierDescription && (
                        <Tooltip>
                          <TooltipTrigger
                            aria-label={mission.modifierDescription}
                            className="inline-flex cursor-help text-muted-foreground hover:text-foreground"
                          >
                            <Info className="size-3.5" />
                          </TooltipTrigger>
                          <TooltipContent>
                            {mission.modifierDescription}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </span>
                  ) : undefined
                }
                trailing={
                  mission.minEnemyLevel != null ? (
                    <Badge variant="secondary" className="tabular-nums">
                      {copy.level} {mission.minEnemyLevel}
                      {mission.maxEnemyLevel != null &&
                        `–${mission.maxEnemyLevel}`}
                    </Badge>
                  ) : undefined
                }
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
