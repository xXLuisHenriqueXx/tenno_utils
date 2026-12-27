import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  Download,
  Eye,
  EyeOff,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Countdown, GameIcon, SectionCard } from "@/components/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNow } from "@/hooks/useNow";
import { useWeeklyActivities } from "@/hooks/useWeeklyActivities";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import type {
  ChecklistKind,
  ChecklistPeriod,
} from "@/types/weeklyActivities.types";
import { getMasteryRankDailyCaps } from "@/utils/masteryRank";
import {
  getNextDailyResetUtc,
  getNextWeeklyResetUtc,
} from "@/utils/utcResets";
import type { BaseSectionProps } from "./section.types";

type WeeklyActivitiesProps = BaseSectionProps;

function PeriodResetBadge({
  period,
  language,
}: {
  period: ChecklistPeriod;
  language: BaseSectionProps["language"];
}) {
  const now = useNow(1000);
  const copy = getUiCopy(language);
  const target =
    period === "daily"
      ? getNextDailyResetUtc(now).toISOString()
      : getNextWeeklyResetUtc(now).toISOString();

  return (
    <Countdown
      target={target}
      prefix={period === "daily" ? copy.resets.daily : copy.resets.weekly}
      language={language}
      size="sm"
      showSeconds={period === "daily"}
    />
  );
}

export function WeeklyActivities({
  language,
  compact,
  ...sectionProps
}: WeeklyActivitiesProps) {
  const copy = getUiCopy(language);
  const isPt = language === "pt";

  const [activePeriod, setActivePeriod] = useState<ChecklistPeriod>("daily");
  const [customizing, setCustomizing] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newKind, setNewKind] = useState<ChecklistKind>("boolean");
  const [newTarget, setNewTarget] = useState("5");
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const {
    daily,
    weekly,
    toggleActivity,
    incrementActivity,
    decrementActivity,
    resetPeriodProgress,
    toggleHiddenItem,
    moveItem,
    addCustomItem,
    removeCustomItem,
    exportChecklistJson,
    importChecklistJson,
  } = useWeeklyActivities();

  const summary = activePeriod === "daily" ? daily : weekly;
  const entries = customizing ? summary.allEntries : summary.visibleEntries;
  const masteryRank = useTennoProfileStore((s) => s.masteryRank);
  const mrCaps = getMasteryRankDailyCaps(masteryRank);
  const locale = isPt ? "pt-BR" : "en-US";

  const getDailyCapBadge = (itemId: string): string | null => {
    if (itemId === "daily-syndicate-standing") {
      return `${mrCaps.standingCap.toLocaleString(locale)} Standing`;
    }
    if (itemId === "daily-focus-cap") {
      return `${mrCaps.focusCap.toLocaleString(locale)} ${isPt ? "Foco" : "Focus"}`;
    }
    return null;
  };

  const handleAddCustom = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const parsedTarget = Number.parseInt(newTarget, 10);
    const created = addCustomItem({
      period: activePeriod,
      title: trimmed,
      location: newLocation.trim() || undefined,
      kind: newKind,
      target:
        newKind === "counter" && Number.isFinite(parsedTarget)
          ? Math.max(2, parsedTarget)
          : 1,
    });

    if (created) {
      setNewTitle("");
      setNewLocation("");
      toast.success(
        isPt
          ? `"${created.title}" adicionado ao checklist.`
          : `Added "${created.title}" to checklist.`,
      );
    }
  };

  const handleExport = () => {
    const json = exportChecklistJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tenno-utils-checklists.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success(
      isPt
        ? "Checklists exportados em JSON."
        : "Checklists exported as JSON.",
    );
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importChecklistJson(text);
      if (result.ok) {
        toast.success(
          isPt
            ? "Checklists importados com sucesso!"
            : "Checklists imported successfully!",
        );
      } else {
        toast.error(
          isPt
            ? `JSON inválido: ${result.error}`
            : `Invalid JSON: ${result.error}`,
        );
      }
    } finally {
      event.target.value = "";
    }
  };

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
          {summary.completedCount}/{summary.totalCount}
        </Badge>
      }
      actions={
        <Button
          type="button"
          variant={customizing ? "default" : "ghost"}
          size="xs"
          onClick={() => setCustomizing((prev) => !prev)}
          aria-pressed={customizing}
        >
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {customizing ? copy.weekly.doneCustomizing : copy.weekly.customize}
          </span>
        </Button>
      }
      language={language}
      compact={compact}
      {...sectionProps}
    >
      {/* Period Switcher + Active UTC Reset Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={activePeriod}
          onValueChange={(value) => setActivePeriod(value as ChecklistPeriod)}
        >
          <TabsList>
            <TabsTrigger value="daily">
              <span>{copy.weekly.dailyTab}</span>
              <span className="text-[11px] opacity-75 tabular-nums">
                {daily.completedCount}/{daily.totalCount}
              </span>
            </TabsTrigger>
            <TabsTrigger value="weekly">
              <span>{copy.weekly.weeklyTab}</span>
              <span className="text-[11px] opacity-75 tabular-nums">
                {weekly.completedCount}/{weekly.totalCount}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <PeriodResetBadge period={activePeriod} language={language} />
      </div>

      {/* Overall fractional progress */}
      <Progress value={summary.completionPercentage}>
        <ProgressLabel>
          {summary.completedCount}/{summary.totalCount} {copy.completed}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      {/* Mastery Rank Daily Caps Reference Strip */}
      {activePeriod === "daily" && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          <Badge variant="gold" className="font-mono text-[10px]">
            {mrCaps.label}
          </Badge>
          <span>
            Standing:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {mrCaps.standingCap.toLocaleString(locale)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {isPt ? "Foco" : "Focus"}:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {mrCaps.focusCap.toLocaleString(locale)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Trades:{" "}
            <strong className="font-mono text-foreground tabular-nums">
              {mrCaps.tradesCap}
            </strong>
          </span>
        </div>
      )}

      {/* Customization Panel */}
      {customizing && (
        <div className="space-y-3 rounded-xl border border-primary/25 bg-primary/5 p-3">
          <form
            onSubmit={handleAddCustom}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={copy.weekly.titlePlaceholder}
              aria-label={copy.weekly.addCustom}
              className="h-8 min-w-[180px] flex-1 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder={copy.weekly.locationPlaceholder}
              aria-label={copy.weekly.locationPlaceholder}
              className="h-8 w-36 rounded-lg border border-input bg-card/90 px-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <div className="inline-flex rounded-lg border border-border bg-card/70 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setNewKind("boolean")}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 font-medium transition-colors",
                  newKind === "boolean"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {copy.weekly.kindBoolean}
              </button>
              <button
                type="button"
                onClick={() => setNewKind("counter")}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 font-medium transition-colors",
                  newKind === "counter"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {copy.weekly.kindCounter}
              </button>
            </div>
            {newKind === "counter" && (
              <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span>{copy.weekly.targetLabel}:</span>
                <input
                  type="number"
                  min={2}
                  max={999}
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="h-8 w-16 rounded-lg border border-input bg-card/90 px-2 text-center font-mono text-xs text-foreground outline-none focus-visible:border-ring"
                />
              </label>
            )}
            <Button type="submit" size="xs">
              <Plus className="size-3.5" aria-hidden="true" />
              {copy.weekly.addCustom}
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleExport}
              >
                <Download className="size-3.5" aria-hidden="true" />
                {copy.weekly.exportJson}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload className="size-3.5" aria-hidden="true" />
                {copy.weekly.importJson}
              </Button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImport(e)}
                className="hidden"
              />
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                resetPeriodProgress(activePeriod);
                toast.info(
                  isPt ? "Marcações limpas." : "Checklist progress cleared.",
                );
              }}
              className="text-muted-foreground hover:text-destructive"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {copy.weekly.resetNow}
            </Button>
          </div>
        </div>
      )}

      {/* Checklist Grid */}
      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-xs text-muted-foreground">
            {copy.weekly.emptyVisible}
          </p>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setCustomizing(true)}
          >
            {copy.weekly.customize}
          </Button>
        </div>
      ) : (
        <ScrollArea
          className={cn("pr-1", compact && "max-h-[380px]")}
        >
          <div
            className={cn(
              "grid grid-cols-1 gap-2 pr-1 pb-1 @xl/card:grid-cols-2 @4xl/card:grid-cols-3",
              compact && "gap-1.5",
            )}
          >
          {entries.map((entry, index) => {
            const { item, current, target, isCompleted, isHidden, percent } =
              entry;
            const isCounter = item.kind === "counter" && target > 1;
            const mrCapBadge = getDailyCapBadge(item.id);

            return (
              <div
                key={item.id}
                className={cn(
                  "flex min-h-[44px] flex-col justify-between gap-2 rounded-xl border border-border/80 transition-colors",
                  compact ? "p-2.5" : "p-3",
                  isCompleted
                    ? "bg-muted/45 opacity-80"
                    : "bg-surface-elevated/55 hover:border-primary/30 hover:bg-surface-elevated",
                  isHidden && "border-dashed opacity-50",
                )}
              >
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    checked={isCompleted}
                    onCheckedChange={() => toggleActivity(item.id)}
                    aria-label={item.title}
                    className="mt-0.5"
                  />

                  <button
                    type="button"
                    onClick={() => toggleActivity(item.id)}
                    className="min-w-0 flex-1 cursor-pointer space-y-0.5 text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <p
                        className={cn(
                          "truncate text-sm font-medium text-foreground",
                          isCompleted && "text-muted-foreground line-through",
                        )}
                      >
                        {item.title}
                      </p>
                      {mrCapBadge && (
                        <Badge
                          variant="gold"
                          className="h-4 px-1.5 py-0 font-mono text-[10px] tabular-nums"
                        >
                          {mrCapBadge}
                        </Badge>
                      )}
                      {item.isCustom && (
                        <Badge
                          variant="cyan"
                          className="h-4 px-1.5 py-0 text-[10px]"
                        >
                          {copy.weekly.customBadge}
                        </Badge>
                      )}
                      {isHidden && (
                        <Badge
                          variant="outline"
                          className="h-4 px-1.5 py-0 text-[10px]"
                        >
                          {copy.weekly.hiddenLabel}
                        </Badge>
                      )}
                    </div>

                    {!compact && item.description && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    )}

                    {item.location && (
                      <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground/80">
                        <MapPin
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.location}</span>
                      </p>
                    )}
                  </button>

                  {isCounter && !customizing && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => decrementActivity(item.id)}
                        disabled={current <= 0}
                        aria-label={`${isPt ? "Diminuir" : "Decrease"} ${item.title}`}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border bg-card/80 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="size-3" aria-hidden="true" />
                      </button>
                      <span className="min-w-[36px] text-center font-mono text-xs font-semibold tabular-nums text-foreground">
                        {current}/{target}
                      </span>
                      <button
                        type="button"
                        onClick={() => incrementActivity(item.id)}
                        disabled={current >= target}
                        aria-label={`${isPt ? "Aumentar" : "Increase"} ${item.title}`}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border bg-card/80 text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Thin fractional progress bar for counter items */}
                {isCounter && (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-muted/80">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-200",
                        isCompleted ? "bg-success" : "bg-primary",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                )}

                {/* Reorder / Hide / Delete controls when customizing */}
                {customizing && (
                  <div className="flex items-center justify-between gap-1 border-t border-border/50 pt-1.5">
                    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                      {isCounter ? `${current}/${target}` : copy.weekly.kindBoolean}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={index === 0}
                        onClick={() => moveItem(activePeriod, item.id, "up")}
                        aria-label={`${isPt ? "Subir" : "Move up"} ${item.title}`}
                      >
                        <ArrowUp className="size-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={index === entries.length - 1}
                        onClick={() => moveItem(activePeriod, item.id, "down")}
                        aria-label={`${isPt ? "Descer" : "Move down"} ${item.title}`}
                      >
                        <ArrowDown className="size-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => toggleHiddenItem(item.id)}
                        aria-label={
                          isHidden
                            ? `${isPt ? "Exibir" : "Show"} ${item.title}`
                            : `${isPt ? "Ocultar" : "Hide"} ${item.title}`
                        }
                      >
                        {isHidden ? (
                          <EyeOff className="size-3 text-muted-foreground" />
                        ) : (
                          <Eye className="size-3 text-primary" />
                        )}
                      </Button>
                      {item.isCustom && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => removeCustomItem(item.id)}
                          aria-label={`${isPt ? "Remover" : "Remove"} ${item.title}`}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </ScrollArea>
      )}

      <p className="text-xs text-muted-foreground">
        {activePeriod === "daily"
          ? copy.weekly.dailyResetNote
          : copy.weekly.resetNote}
      </p>
    </SectionCard>
  );
}

export default WeeklyActivities;
