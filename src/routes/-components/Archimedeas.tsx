import { useState } from "react";
import { FlaskConical, ShieldAlert } from "lucide-react";
import {
  Countdown,
  FactionBadge,
  GameIcon,
  SectionCard,
} from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Archimedea, ArchimedeaModifier } from "@/lib/api/schemas";
import { getUiCopy } from "@/lib/i18n";
import { resolveFactionIcon, resolveMissionTypeIcon } from "@/lib/icons";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { getModifierName } from "@/utils/getModifierName";
import type { BaseSectionProps } from "./section.types";

interface ArchimedeasProps extends BaseSectionProps {
  data: Archimedea[];
}

function ArchimedeasSkeleton() {
  return (
    <div className="space-y-2.5">
      <Skeleton className="h-9 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

function ModifierPillList({
  title,
  modifiers,
}: {
  title: string;
  modifiers: ArchimedeaModifier[];
}) {
  if (modifiers.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {modifiers.map((modifier) => (
          <div
            key={modifier.key ?? modifier.name}
            className="rounded-lg border border-border/70 bg-muted/45 px-2.5 py-2"
          >
            <div className="flex items-center justify-between gap-1.5">
              <p className="text-xs font-semibold text-foreground">
                {getModifierName(modifier)}
              </p>
              {modifier.isHard && (
                <Badge variant="danger" className="px-1.5 py-0 text-[10px]">
                  Hard
                </Badge>
              )}
            </div>
            {modifier.description && (
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                {modifier.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Archimedeas({
  data,
  language,
  compact,
  ...sectionProps
}: ArchimedeasProps) {
  const copy = getUiCopy(language);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const safeIndex =
    selectedIndex < data.length ? selectedIndex : 0;
  const current = data.at(safeIndex);

  return (
    <SectionCard
      id="section-archimedeas"
      title={copy.sections.archimedeas}
      icon={
        <GameIcon
          src={WARFRAME_ICONS.activities.steelPath}
          alt={copy.sections.archimedeas}
          size="sm"
          tintClassName="bg-primary"
          fallbackIcon={FlaskConical}
        />
      }
      language={language}
      compact={compact}
      isEmpty={!sectionProps.isLoading && !sectionProps.isError && data.length === 0}
      emptyIcon={<FlaskConical className="size-5" aria-hidden="true" />}
      emptyTitle={copy.empty.archimedeasTitle}
      emptyDescription={copy.empty.archimedeasDesc}
      skeleton={<ArchimedeasSkeleton />}
      {...sectionProps}
    >
      {data.length > 1 && (
        <Tabs
          value={String(safeIndex)}
          onValueChange={(value) => setSelectedIndex(Number(value))}
        >
          <TabsList>
            {data.map((item, idx) => (
              <TabsTrigger key={item.id ?? idx} value={String(idx)}>
                {item.type ?? `Archimedea ${idx + 1}`}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}

      {current && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              {current.type ?? copy.sections.archimedeas}
            </p>
            <Countdown
              target={current.expiry}
              language={language}
              size="sm"
              showSeconds={false}
            />
          </div>

          <ModifierPillList
            title={copy.personalModifiers}
            modifiers={current.personalModifiers}
          />

          {current.missions.length > 0 && (
            <div className="flex flex-col gap-2">
              {current.missions.map((mission, index) => {
                const faction =
                  mission.faction ?? mission.factionKey ?? copy.unknown;
                const factionKey = mission.factionKey ?? faction;
                const missionType =
                  mission.missionType ?? mission.missionTypeKey ?? copy.unknown;
                const MissionIcon = resolveMissionTypeIcon(
                  mission.missionTypeKey ?? missionType,
                );

                return (
                  <div
                    key={`${mission.missionTypeKey ?? missionType}-${index}`}
                    className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-surface-elevated/55 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <GameIcon
                          src={resolveFactionIcon(factionKey)}
                          alt={faction}
                          size="md"
                          tintClassName="bg-primary"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                            <MissionIcon
                              className="size-3.5 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {index + 1}. {missionType}
                            </span>
                          </p>
                          <FactionBadge
                            faction={faction}
                            factionKey={factionKey}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {mission.deviation && (
                      <div className="rounded-lg border border-warning/25 bg-warning/8 px-2.5 py-2">
                        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-warning">
                          <ShieldAlert className="size-3" aria-hidden="true" />
                          {copy.deviation}: {getModifierName(mission.deviation)}
                        </p>
                        {mission.deviation.description && !compact && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {mission.deviation.description}
                          </p>
                        )}
                      </div>
                    )}

                    {!compact && (
                      <ModifierPillList
                        title={copy.risks}
                        modifiers={mission.risks}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}
