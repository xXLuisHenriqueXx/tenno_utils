import { Suspense, lazy, useCallback, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Flame,
  Gamepad2,
  Radio,
  RefreshCw,
  Search,
  Settings2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AdversaryTracker } from "./-components/AdversaryTracker";
import { Alerts } from "./-components/Alerts";
import { Arbitration } from "./-components/Arbitration";
import { ArchonHunts } from "./-components/ArchonHunts";
import { CheatSheetDialog } from "./-components/CheatSheetDialog";
import { Cycles } from "./-components/Cycles";
import { DuviriCircuit } from "./-components/DuviriCircuit";
import { Events } from "./-components/Events";
import { FarmWishlist } from "./-components/FarmWishlist";
import { Fissures } from "./-components/Fissures";
import { Footer } from "./-components/Footer";
import {
  FoundryAlertsObserver,
  FoundryTracker,
} from "./-components/FoundryTracker";
import { HelminthChecklist } from "./-components/HelminthChecklist";
import { Invasions } from "./-components/Invasions";
import { MobileNav } from "./-components/MobileNav";
import { Sortie } from "./-components/Sortie";
import { SteelPath } from "./-components/SteelPath";
import { TradeTracker } from "./-components/TradeTracker";
import { Varzia } from "./-components/Varzia";
import { VendorsSummary } from "./-components/VendorsSummary";
import { VoidTrader } from "./-components/VoidTrader";
import { WatchlistPopover } from "./-components/WatchlistPopover";
import { WeaponsTracker } from "./-components/WeaponsTracker";
import type { BaseSectionProps } from "./-components/section.types";

import { ResetTimers, SyncStatusIndicator } from "@/components/domain";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LAYOUT_PROFILES,
  resolveVisibleSections,
} from "@/data/layout-presets";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { usePreferences } from "@/hooks/usePreferences";
import {
  WorldAlertRulesObserver,
  useWatchlistNotifications,
} from "@/hooks/useWatchlistNotifications";
import { useWorldState } from "@/lib/api";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import type { DashboardView, SectionId } from "@/stores/preferences.store";
import { useTennoProfileStore } from "@/stores/tennoProfile.store";
import { getMasteryRankDailyCaps } from "@/utils/masteryRank";

const LazyArchimedeas = lazy(() =>
  import("./-components/Archimedeas").then((m) => ({ default: m.Archimedeas })),
);
const LazyNightwave = lazy(() =>
  import("./-components/Nightwave").then((m) => ({ default: m.Nightwave })),
);
const LazyWeeklyActivities = lazy(() =>
  import("./-components/WeeklyActivities").then((m) => ({
    default: m.WeeklyActivities,
  })),
);
const LazySettingsSheet = lazy(() => import("./-components/SettingsSheet"));

export const Route = createFileRoute("/")({
  component: Home,
});

function getGameplaySpanClass(id: SectionId): string {
  switch (id) {
    case "cycles":
      return "md:col-span-12";
    case "fissures":
    case "weeklyActivities":
    case "weaponsTracker":
    case "farmWishlist":
      return "md:col-span-12 xl:col-span-6";
    default:
      return "md:col-span-6 xl:col-span-4";
  }
}

function getFilteredSpanClass(id: SectionId): string {
  switch (id) {
    case "cycles":
    case "weeklyActivities":
      return "lg:col-span-12";
    case "fissures":
    case "weaponsTracker":
    case "farmWishlist":
    case "invasions":
      return "lg:col-span-7";
    default:
      return "lg:col-span-5";
  }
}

function Home() {
  const prefs = usePreferences();
  const masteryRank = useTennoProfileStore((s) => s.masteryRank);
  const mrCaps = getMasteryRankDailyCaps(masteryRank);
  const copy = getUiCopy(prefs.language);
  const isPt = prefs.language === "pt";

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const quickSearchRef = useRef<HTMLInputElement | null>(null);

  const {
    data: worldState,
    error,
    isLoading,
    isFetching,
    isError,
    isStale,
    isOffline,
    hasCachedData,
    dataUpdatedAt,
    refetch,
  } = useWorldState({
    language: prefs.language,
    pollIntervalMs: prefs.pollIntervalMs,
  });

  const watchlistMatches = useWatchlistNotifications(
    worldState,
    prefs.favorites,
    prefs.notificationsEnabled,
    prefs.language,
    prefs.soundMuted,
  );

  const toggleGameplayMode = prefs.toggleGameplayMode;
  const toggleSoundMuted = prefs.toggleSoundMuted;
  const setActiveView = prefs.setActiveView;
  const setLayoutProfile = prefs.setLayoutProfile;

  const handleSelectView = useCallback(
    (view: DashboardView) => {
      setActiveView(view);
      if (prefs.layoutProfile !== "full") {
        setLayoutProfile("full");
      }
      if (quickSearch.length > 0) {
        setQuickSearch("");
      }
    },
    [setActiveView, setLayoutProfile, prefs.layoutProfile, quickSearch.length],
  );

  const handleFocusSearch = useCallback(() => {
    quickSearchRef.current?.focus();
    quickSearchRef.current?.select();
  }, []);

  const handleToggleCheatSheet = useCallback(() => {
    setCheatSheetOpen((prev) => !prev);
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !prefs.soundMuted;
    toggleSoundMuted();
    toast.info(
      isPt
        ? nextMuted
          ? "Alertas sonoros mutados (M)"
          : "Alertas sonoros ativados (M)"
        : nextMuted
          ? "Alert sounds muted (M)"
          : "Alert sounds unmuted (M)",
    );
  }, [prefs.soundMuted, isPt, toggleSoundMuted]);

  const handleEscape = useCallback(() => {
    if (cheatSheetOpen) {
      setCheatSheetOpen(false);
      return;
    }
    if (settingsOpen) {
      setSettingsOpen(false);
      return;
    }
    if (quickSearch.length > 0) {
      setQuickSearch("");
      quickSearchRef.current?.blur();
    }
  }, [cheatSheetOpen, settingsOpen, quickSearch]);

  useGlobalShortcuts({
    onToggleGameplay: toggleGameplayMode,
    onFocusSearch: handleFocusSearch,
    onToggleCheatSheet: handleToggleCheatSheet,
    onToggleMute: handleToggleMute,
    onEscape: handleEscape,
    onSelectView: handleSelectView,
  });

  const gameplayMode = prefs.gameplayMode;
  const compact = gameplayMode || prefs.density === "compact";
  const staleNotice =
    (isStale || isError || isOffline) && worldState
      ? copy.staleBanner
      : undefined;

  const hiddenSet = useMemo(
    () => new Set(prefs.hiddenSections),
    [prefs.hiddenSections],
  );
  const isVisible = (id: SectionId) => !hiddenSet.has(id);

  const isCrossViewFiltered =
    !gameplayMode &&
    (quickSearch.trim().length > 0 || prefs.layoutProfile !== "full");

  const filteredOrGameplaySections = useMemo(
    () =>
      resolveVisibleSections({
        sectionOrder: prefs.sectionOrder,
        hiddenSections: prefs.hiddenSections,
        pinnedSections: prefs.pinnedSections,
        gameplayMode,
        layoutProfile: prefs.layoutProfile,
        quickSearchQuery: quickSearch,
        sectionTitles: copy.sections,
      }),
    [
      prefs.sectionOrder,
      prefs.hiddenSections,
      prefs.pinnedSections,
      gameplayMode,
      prefs.layoutProfile,
      quickSearch,
      copy.sections,
    ],
  );

  const makeSharedProps = (id: SectionId): BaseSectionProps => {
    const isCollapsed = gameplayMode
      ? false
      : prefs.collapsedSections.includes(id);
    return {
      open: !isCollapsed,
      onOpenChange: (nextOpen) => prefs.setSectionCollapsed(id, !nextOpen),
      compact,
      language: prefs.language,
      pinned: prefs.pinnedSections.includes(id),
      onTogglePin: () => prefs.toggleSectionPinned(id),
      isLoading: isLoading && !worldState,
      isError: isError && !worldState,
      errorMessage: error?.message,
      onRetry: () => void refetch(),
      isRetrying: isFetching,
      isStale: Boolean(staleNotice),
      staleLabel: staleNotice,
    };
  };

  const renderSection = (
    id: SectionId,
    options?: { cyclesVariant?: "card" | "strip" },
  ) => {
    const shared = makeSharedProps(id);

    switch (id) {
      case "cycles":
        return (
          <Cycles
            {...shared}
            variant={options?.cyclesVariant ?? "card"}
            earth={worldState?.earthCycle ?? null}
            vallis={worldState?.vallisCycle ?? null}
            cambion={worldState?.cambionCycle ?? null}
            cetus={worldState?.cetusCycle ?? null}
            duviri={worldState?.duviriCycle ?? null}
            zariman={worldState?.zarimanCycle ?? null}
          />
        );
      case "fissures":
        return <Fissures {...shared} data={worldState?.fissures ?? []} />;
      case "voidTrader":
        return <VoidTrader {...shared} data={worldState?.voidTrader ?? null} />;
      case "varzia":
        return <Varzia {...shared} data={worldState?.vaultTrader ?? null} />;
      case "alerts":
        return <Alerts {...shared} data={worldState?.alerts ?? []} />;
      case "invasions":
        return <Invasions {...shared} data={worldState?.invasions ?? []} />;
      case "sortie":
        return <Sortie {...shared} data={worldState?.sortie ?? null} />;
      case "archonHunt":
        return <ArchonHunts {...shared} data={worldState?.archonHunt ?? null} />;
      case "arbitration":
        return <Arbitration {...shared} data={worldState?.arbitration ?? null} />;
      case "nightwave":
        return (
          <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
            <LazyNightwave {...shared} data={worldState?.nightwave ?? null} />
          </Suspense>
        );
      case "steelPath":
        return <SteelPath {...shared} data={worldState?.steelPath ?? null} />;
      case "duviriCircuit":
        return (
          <DuviriCircuit {...shared} data={worldState?.duviriCycle ?? null} />
        );
      case "farmWishlist":
        return <FarmWishlist {...shared} />;
      case "foundry":
        return <FoundryTracker {...shared} />;
      case "trade":
        return <TradeTracker {...shared} />;
      case "adversary":
        return <AdversaryTracker {...shared} />;
      case "helminth":
        return <HelminthChecklist {...shared} />;
      case "weaponsTracker":
        return <WeaponsTracker {...shared} />;
      case "archimedeas":
        return (
          <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
            <LazyArchimedeas
              {...shared}
              data={worldState?.archimedeas ?? []}
            />
          </Suspense>
        );
      case "events":
        return (
          <Events
            {...shared}
            events={worldState?.events ?? []}
            construction={worldState?.constructionProgress ?? null}
          />
        );
      case "weeklyActivities":
        return (
          <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
            <LazyWeeklyActivities
              open={shared.open}
              onOpenChange={shared.onOpenChange}
              compact={compact}
              language={prefs.language}
              pinned={shared.pinned}
              onTogglePin={shared.onTogglePin}
            />
          </Suspense>
        );
    }
  };

  const navViews: Array<{
    id: DashboardView;
    label: string;
    keycap: string;
    icon: typeof Radio;
  }> = [
    { id: "live", label: copy.nav.live, keycap: "1", icon: Radio },
    { id: "endgame", label: copy.nav.endgame, keycap: "2", icon: Flame },
    { id: "progress", label: copy.nav.progress, keycap: "3", icon: CheckSquare },
  ];

  const renderLiveView = () => {
    const showVendors =
      isVisible("voidTrader") || isVisible("steelPath") || isVisible("varzia");

    return (
      <div className="flex flex-col gap-4">
        {/* Top Compact Cycles Telemetry Strip */}
        {isVisible("cycles") &&
          renderSection("cycles", { cyclesVariant: "strip" })}

        {/* Asymmetric 2-column Live Layout (no forced height stretching) */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Primary Column: Void Fissures */}
          {isVisible("fissures") && (
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              {renderSection("fissures")}
            </div>
          )}

          {/* Secondary Column: Vendors + Invasions + Arbitration + Alerts */}
          <div
            className={cn(
              "flex min-w-0 flex-col gap-4",
              isVisible("fissures")
                ? "lg:col-span-5 xl:col-span-4"
                : "lg:col-span-12",
            )}
          >
            {showVendors && (
              <VendorsSummary
                {...makeSharedProps("voidTrader")}
                voidTrader={
                  isVisible("voidTrader")
                    ? (worldState?.voidTrader ?? null)
                    : null
                }
                steelPath={
                  isVisible("steelPath")
                    ? (worldState?.steelPath ?? null)
                    : null
                }
                vaultTrader={
                  isVisible("varzia")
                    ? (worldState?.vaultTrader ?? null)
                    : null
                }
              />
            )}
            {isVisible("invasions") && renderSection("invasions")}
            {isVisible("arbitration") && renderSection("arbitration")}
            {isVisible("alerts") && renderSection("alerts")}
          </div>
        </div>
      </div>
    );
  };

  const renderEndgameView = () => (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      {/* Independent Left Column: Archimedeas + Events + Varzia */}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-6">
        {isVisible("archimedeas") && renderSection("archimedeas")}
        {isVisible("events") && renderSection("events")}
        {isVisible("varzia") && renderSection("varzia")}
        {isVisible("steelPath") && renderSection("steelPath")}
      </div>

      {/* Independent Right Column: Duviri/Incarnons + Sortie + Archon + Nightwave */}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-6">
        {isVisible("duviriCircuit") && renderSection("duviriCircuit")}
        {isVisible("sortie") && renderSection("sortie")}
        {isVisible("archonHunt") && renderSection("archonHunt")}
        {isVisible("nightwave") && renderSection("nightwave")}
      </div>
    </div>
  );

  const renderProgressView = () => (
    <div className="flex flex-col gap-4">
      {/* Top Full-Width Checklists */}
      {isVisible("weeklyActivities") && renderSection("weeklyActivities")}

      {/* Two Independent Columns: Arsenal Trackers + Session Tools */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-7">
          {isVisible("farmWishlist") && renderSection("farmWishlist")}
          {isVisible("weaponsTracker") && renderSection("weaponsTracker")}
          {isVisible("helminth") && renderSection("helminth")}
        </div>

        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          {isVisible("foundry") && renderSection("foundry")}
          {isVisible("adversary") && renderSection("adversary")}
          {isVisible("trade") && renderSection("trade")}
        </div>
      </div>
    </div>
  );

  return (
    <div
      id="top"
      data-gameplay-mode={gameplayMode ? "true" : undefined}
      className="warframe-backdrop min-h-dvh"
    >
      {/* Clean Single-Row Sticky Header */}
      <header className="glass-surface sticky top-0 z-30 border-b border-border/80">
        <div
          className={cn(
            "mx-auto flex h-14 w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6",
            gameplayMode && "h-11 max-w-none px-3",
          )}
        >
          {/* Left: Brand + 3 Primary Context Tabs */}
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex shrink-0 items-center gap-2">
              <img
                src={WARFRAME_ICONS.factions.Tenno}
                alt="Tenno Utils"
                width={18}
                height={18}
                className="size-[18px] object-contain opacity-90"
              />
              {!gameplayMode && (
                <h1 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                  {copy.appName}
                </h1>
              )}
            </div>

            {gameplayMode ? (
              <SyncStatusIndicator
                dataUpdatedAt={dataUpdatedAt}
                isFetching={isFetching}
                isError={isError}
                isOffline={isOffline}
                hasCachedData={hasCachedData}
                language={prefs.language}
              />
            ) : (
              <nav
                aria-label={isPt ? "Visões principais" : "Primary views"}
                className="hidden items-center gap-1 md:flex"
              >
                {navViews.map(({ id, label, keycap, icon: Icon }) => {
                  const active =
                    !isCrossViewFiltered && prefs.activeView === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectView(id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        active
                          ? "bg-surface-elevated text-foreground ring-1 ring-border"
                          : "text-muted-foreground hover:bg-surface-elevated/50 hover:text-foreground",
                      )}
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                      <span>{label}</span>
                      <kbd className="rounded border border-border/80 px-1 font-mono text-[10px] text-muted-foreground">
                        {keycap}
                      </kbd>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Center timers in Gameplay Mode */}
          {gameplayMode && (
            <ResetTimers language={prefs.language} compact className="hidden sm:flex" />
          )}

          {/* Right: Compact Search, Gameplay Toggle, Cheat Sheet, Settings */}
          <div className="flex shrink-0 items-center gap-1.5">
            {!gameplayMode && (
              <div className="relative hidden w-44 sm:block lg:w-52">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  ref={quickSearchRef}
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder={isPt ? "Buscar (/)" : "Search (/)"}
                  aria-label={
                    isPt ? "Busca rápida global" : "Global quick search"
                  }
                  className="h-8 w-full rounded-lg border border-input bg-surface-elevated/60 pr-6 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                {quickSearch.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuickSearch("")}
                    aria-label={isPt ? "Limpar busca" : "Clear search"}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            )}

            <Button
              variant={gameplayMode ? "gold" : "outline"}
              size="sm"
              onClick={prefs.toggleGameplayMode}
              aria-pressed={gameplayMode}
              title={`${gameplayMode ? copy.exitGameplayMode : copy.gameplayMode} (G)`}
            >
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {gameplayMode ? copy.exitGameplayMode : "Gameplay"}
              </span>
              <kbd className="hidden rounded border border-current/25 px-1 font-mono text-[10px] opacity-75 lg:inline">
                G
              </kbd>
            </Button>

            {gameplayMode && (
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => void refetch()}
                disabled={isFetching}
                aria-label={copy.refresh}
              >
                <RefreshCw
                  className={cn("size-3.5", isFetching && "animate-spin")}
                  aria-hidden="true"
                />
              </Button>
            )}

            {!gameplayMode && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCheatSheetOpen(true)}
                aria-label="Cheat Sheet (?)"
                title="Cheat Sheet (?)"
              >
                <BookOpen className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="hidden lg:inline">Cheat Sheet</span>
                <kbd className="hidden rounded border border-border px-1 font-mono text-[10px] text-muted-foreground lg:inline">
                  ?
                </kbd>
              </Button>
            )}

            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setSettingsOpen(true)}
              aria-label={copy.settings}
              title={copy.settings}
            >
              <Settings2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      {/* Quiet Secondary Status & Utility Bar (hidden in Gameplay Mode) */}
      {!gameplayMode && (
        <div className="border-b border-border/50 bg-card/40">
          <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <SyncStatusIndicator
                dataUpdatedAt={dataUpdatedAt}
                isFetching={isFetching}
                isError={isError}
                isOffline={isOffline}
                hasCachedData={hasCachedData}
                language={prefs.language}
              />

              <button
                type="button"
                onClick={() => void refetch()}
                disabled={isFetching}
                aria-label={copy.refresh}
                title={copy.refresh}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
              >
                <RefreshCw
                  className={cn("size-3", isFetching && "animate-spin")}
                  aria-hidden="true"
                />
              </button>

              <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden="true" />

              <ResetTimers language={prefs.language} compact />

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title={`Standing: ${mrCaps.standingCap.toLocaleString()} · Focus: ${mrCaps.focusCap.toLocaleString()} · Trades: ${mrCaps.tradesCap}`}
                className="hidden cursor-pointer rounded-md bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium text-gold transition-colors hover:bg-muted sm:inline-flex"
              >
                {mrCaps.label}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Optional Quick Focus Presets */}
              <div
                className="hidden items-center gap-1 xl:flex"
                role="group"
                aria-label={isPt ? "Perfis de foco" : "Focus presets"}
              >
                {LAYOUT_PROFILES.filter((p) => p.id !== "full").map(
                  (profile) => {
                    const active = prefs.layoutProfile === profile.id;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() =>
                          prefs.setLayoutProfile(active ? "full" : profile.id)
                        }
                        aria-pressed={active}
                        className={cn(
                          "h-6 cursor-pointer rounded-md px-2 text-[11px] font-medium transition-colors duration-150",
                          active
                            ? "bg-primary/15 text-primary"
                            : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground",
                        )}
                      >
                        {isPt ? profile.labelPt : profile.labelEn}
                      </button>
                    );
                  },
                )}
              </div>

              <WatchlistPopover
                matches={watchlistMatches}
                favoritesCount={prefs.favorites.length}
                language={prefs.language}
                onOpenSettings={() => setSettingsOpen(true)}
              />

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={
                  prefs.soundMuted
                    ? isPt
                      ? "Ativar som de alertas"
                      : "Unmute alert sounds"
                    : isPt
                      ? "Silenciar som de alertas"
                      : "Mute alert sounds"
                }
                title={
                  prefs.soundMuted
                    ? isPt
                      ? "Som mutado (M)"
                      : "Sound muted (M)"
                    : isPt
                      ? "Som ativo (M)"
                      : "Sound on (M)"
                }
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {prefs.soundMuted ? (
                  <VolumeX className="size-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="size-3.5 text-foreground" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={cn(
          "mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pt-4 pb-8 sm:px-6",
          gameplayMode && "max-w-none gap-2.5 px-3 py-2.5",
        )}
      >
        {/* Global Status Banners */}
        {isOffline && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs font-medium text-warning"
          >
            <WifiOff className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.offlineBanner}</span>
          </div>
        )}

        {isError && worldState && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {error?.message ?? copy.errorFallback} · {copy.staleBanner}
              </span>
            </div>
            <Button
              variant="outline"
              size="xs"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              {copy.tryAgain}
            </Button>
          </div>
        )}

        {/* Active View / Gameplay Mode / Cross-View Search or Focus Preset */}
        {gameplayMode ? (
          <div className="grid grid-cols-1 items-start gap-2.5 md:grid-cols-12">
            {filteredOrGameplaySections.map((sectionId) => (
              <div
                key={sectionId}
                className={cn("min-w-0", getGameplaySpanClass(sectionId))}
              >
                {renderSection(sectionId, {
                  cyclesVariant: sectionId === "cycles" ? "strip" : "card",
                })}
              </div>
            ))}
          </div>
        ) : isCrossViewFiltered ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-elevated/50 px-3 py-2 text-xs">
              <span className="text-muted-foreground">
                {quickSearch.trim()
                  ? isPt
                    ? `Resultados para "${quickSearch.trim()}" (${filteredOrGameplaySections.length})`
                    : `Results for "${quickSearch.trim()}" (${filteredOrGameplaySections.length})`
                  : isPt
                    ? `Perfil ativo: ${LAYOUT_PROFILES.find((p) => p.id === prefs.layoutProfile)?.labelPt ?? ""}`
                    : `Active preset: ${LAYOUT_PROFILES.find((p) => p.id === prefs.layoutProfile)?.labelEn ?? ""}`}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setQuickSearch("");
                  prefs.setLayoutProfile("full");
                }}
              >
                <X className="size-3" />
                {isPt ? "Voltar para abas" : "Back to tabs"}
              </Button>
            </div>

            {filteredOrGameplaySections.length === 0 ? (
              <div className="rounded-xl bg-card px-4 py-8 text-center text-xs text-muted-foreground">
                {isPt
                  ? "Nenhum painel corresponde à busca."
                  : "No panels match your search."}
              </div>
            ) : (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
                {filteredOrGameplaySections.map((sectionId) => (
                  <div
                    key={sectionId}
                    className={cn("min-w-0", getFilteredSpanClass(sectionId))}
                  >
                    {renderSection(sectionId, {
                      cyclesVariant: sectionId === "cycles" ? "strip" : "card",
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : prefs.activeView === "live" ? (
          renderLiveView()
        ) : prefs.activeView === "endgame" ? (
          renderEndgameView()
        ) : (
          renderProgressView()
        )}
      </main>

      <WorldAlertRulesObserver
        worldState={worldState}
        alertRules={prefs.alertRules}
        notificationsEnabled={prefs.notificationsEnabled}
        soundMuted={prefs.soundMuted}
        language={prefs.language}
      />

      <FoundryAlertsObserver
        notificationsEnabled={prefs.notificationsEnabled}
        soundMuted={prefs.soundMuted}
        language={prefs.language}
      />

      <CheatSheetDialog
        open={cheatSheetOpen}
        onOpenChange={setCheatSheetOpen}
        language={prefs.language}
      />

      {!gameplayMode && <Footer language={prefs.language} />}
      {!gameplayMode && (
        <MobileNav
          language={prefs.language}
          activeView={prefs.activeView}
          onSelectView={handleSelectView}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
        />
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <LazySettingsSheet
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
          />
        </Suspense>
      )}
    </div>
  );
}
