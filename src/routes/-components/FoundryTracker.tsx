import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Hammer,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Countdown, SectionCard, SectionCountBadge } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/useNow";
import type { SupportedLanguage } from "@/lib/api/config";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  FOUNDRY_PRESETS,
  useSessionToolsStore,
} from "@/stores/sessionTools.store";
import type { FoundryItem, FoundryPresetId } from "@/stores/sessionTools.store";
import { playAlertChime } from "@/utils/soundAlert";
import type { BaseSectionProps } from "./section.types";

type FoundryTrackerProps = BaseSectionProps;

function FoundryItemRow({
  item,
  language,
  compact,
  onCollect,
  onRestartForma,
}: {
  item: FoundryItem;
  language: SupportedLanguage;
  compact: boolean;
  onCollect: () => void;
  onRestartForma: () => void;
}) {
  const now = useNow(1000);
  const isPt = language === "pt";
  const isReady = now >= item.endsAt;
  const totalMs = Math.max(1, item.endsAt - item.startedAt);
  const elapsedMs = Math.max(0, Math.min(totalMs, now - item.startedAt));
  const percent = Math.round((elapsedMs / totalMs) * 100);
  const isForma =
    item.preset === "forma" || item.name.toLowerCase().includes("forma");

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border/80 bg-surface-elevated/55 transition-colors",
        compact ? "p-2.5" : "p-3",
        isReady && "border-success/50 bg-success/8",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {item.name}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isReady ? (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              <span>{isPt ? "Pronto!" : "Ready!"}</span>
            </Badge>
          ) : (
            <Countdown
              target={new Date(item.endsAt).toISOString()}
              language={language}
              size="sm"
            />
          )}

          {isForma && isReady && (
            <Button
              type="button"
              variant="gold"
              size="xs"
              onClick={onRestartForma}
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              <span>{isPt ? "Iniciar outra Forma" : "Start another Forma"}</span>
            </Button>
          )}

          <Button
            type="button"
            variant={isReady ? "default" : "ghost"}
            size={isReady ? "xs" : "icon-xs"}
            onClick={onCollect}
            aria-label={isPt ? "Coletar / Remover" : "Claim / Remove"}
          >
            {isReady ? (
              <span>{isPt ? "Coletar" : "Claim"}</span>
            ) : (
              <Trash2 className="size-3 text-muted-foreground hover:text-destructive" />
            )}
          </Button>
        </div>
      </div>

      <div className="h-1 w-full overflow-hidden rounded-full bg-muted/80">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700",
            isReady ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Isolated observer that triggers a one-shot notification (toast + optional
 * Web Notification + subtle chime) when any Foundry craft reaches completion.
 */
export function FoundryAlertsObserver({
  notificationsEnabled,
  soundMuted,
  language,
}: {
  notificationsEnabled: boolean;
  soundMuted: boolean;
  language: SupportedLanguage;
}) {
  const now = useNow(5000);
  const foundryItems = useSessionToolsStore((s) => s.foundryItems);
  const markFoundryNotified = useSessionToolsStore(
    (s) => s.markFoundryNotified,
  );

  useEffect(() => {
    for (const item of foundryItems) {
      if (item.notified || now < item.endsAt) continue;
      markFoundryNotified(item.id);

      const title =
        language === "pt"
          ? `Forja concluída: ${item.name}`
          : `Foundry ready: ${item.name}`;
      const description =
        language === "pt"
          ? "Seu item está pronto para coleta na Forja."
          : "Your craft is ready to claim in the Foundry.";

      toast.success(title, { description });
      playAlertChime(soundMuted);

      if (
        notificationsEnabled &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification(title, { body: description, tag: `foundry:${item.id}` });
        } catch {
          // Ignore browser notification errors in restricted contexts
        }
      }
    }
  }, [foundryItems, now, markFoundryNotified, notificationsEnabled, soundMuted, language]);

  return null;
}

export function FoundryTracker({
  language,
  compact,
  ...sectionProps
}: FoundryTrackerProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const foundryItems = useSessionToolsStore((s) => s.foundryItems);
  const startFoundryPreset = useSessionToolsStore((s) => s.startFoundryPreset);
  const startCustomFoundryItem = useSessionToolsStore(
    (s) => s.startCustomFoundryItem,
  );
  const collectFoundryItem = useSessionToolsStore((s) => s.collectFoundryItem);
  const restartForma = useSessionToolsStore((s) => s.restartForma);

  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customHours, setCustomHours] = useState("12");

  const handlePresetClick = (preset: Exclude<FoundryPresetId, "custom">) => {
    const def = FOUNDRY_PRESETS[preset];
    const label = isPt ? def.namePt : def.nameEn;
    startFoundryPreset(preset, label);
    toast.info(
      isPt
        ? `${label} (${def.hours}h) iniciado na Forja.`
        : `Started ${label} (${def.hours}h) in Foundry.`,
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const hours = Number.parseFloat(customHours);
    const created = startCustomFoundryItem(customName, hours);
    if (created) {
      setCustomName("");
      setShowCustom(false);
      toast.info(
        isPt
          ? `${created.name} (${hours}h) iniciado na Forja.`
          : `Started ${created.name} (${hours}h) in Foundry.`,
      );
    }
  };

  return (
    <SectionCard
      id="section-foundry"
      title={copy.sections.foundry}
      icon={<Hammer className="size-4" aria-hidden="true" />}
      badge={<SectionCountBadge count={foundryItems.length} />}
      language={language}
      compact={compact}
      {...sectionProps}
    >
      {/* 1-Click Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          ["forma", "weapon12", "weapon24", "warframe"] as const
        ).map((preset) => {
          const def = FOUNDRY_PRESETS[preset];
          return (
            <Button
              key={preset}
              type="button"
              variant={preset === "forma" ? "gold" : "outline"}
              size="xs"
              onClick={() => handlePresetClick(preset)}
            >
              <Plus className="size-3" aria-hidden="true" />
              <span>
                {preset === "forma"
                  ? "Forma (23h)"
                  : preset === "warframe"
                    ? "Warframe (72h)"
                    : isPt
                      ? def.namePt
                      : def.nameEn}
              </span>
            </Button>
          );
        })}

        <Button
          type="button"
          variant={showCustom ? "default" : "ghost"}
          size="xs"
          onClick={() => setShowCustom((prev) => !prev)}
        >
          <Plus className="size-3" aria-hidden="true" />
          <span>Custom</span>
        </Button>
      </div>

      {/* Custom Craft Form */}
      {showCustom && (
        <form
          onSubmit={handleAddCustom}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 p-2.5"
        >
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={
              isPt ? "Nome do item (ex: Catalisador)" : "Item name (e.g. Catalyst)"
            }
            aria-label={isPt ? "Nome do item na Forja" : "Custom craft name"}
            className="h-8 min-w-[140px] flex-1 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
          />
          <label className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <input
              type="number"
              step="0.5"
              min="0.1"
              max="720"
              value={customHours}
              onChange={(e) => setCustomHours(e.target.value)}
              aria-label={isPt ? "Duração em horas" : "Duration in hours"}
              className="h-8 w-16 rounded-lg border border-input bg-card/90 px-2 text-center font-mono text-xs text-foreground outline-none"
            />
            <span>h</span>
          </label>
          <Button type="submit" size="xs">
            {isPt ? "Iniciar" : "Start"}
          </Button>
        </form>
      )}

      {/* Active Crafts */}
      {foundryItems.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/20 px-3 py-4 text-center text-xs text-muted-foreground">
          {isPt
            ? "Nenhum item em construção. Use os botões acima para iniciar um timer de Forja."
            : "No crafts running. Use the 1-click presets above to start a Foundry timer."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {foundryItems.map((item) => (
            <FoundryItemRow
              key={item.id}
              item={item}
              language={language}
              compact={compact}
              onCollect={() => collectFoundryItem(item.id)}
              onRestartForma={() => {
                restartForma(item.id);
                toast.success(
                  isPt
                    ? "Forma coletada e nova Forma (23h) iniciada!"
                    : "Forma claimed and new Forma (23h) started!",
                );
              }}
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
