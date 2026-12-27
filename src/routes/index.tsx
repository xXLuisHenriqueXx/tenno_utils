import { Suspense, lazy, useCallback, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Gamepad2,
  Globe,
  Maximize2,
  Minimize2,
  Moon,
  RefreshCw,
  Search,
  Settings2,
  Sun,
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
import type { SectionId } from "@/stores/preferences.store";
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

function getSectionSpanClass(id: SectionId, gameplayMode: boolean): string {
  if (gameplayMode) {
    switch (id) {
      case "cycles":
      case "fissures":
        return "md:col-span-2";
      default:
        return "";
    }
  }
  switch (id) {
    case "cycles":
    case "fissures":
    case "invasions":
    case "voidTrader":
    case "farmWishlist":
    case "weaponsTracker":
      return "md:col-span-2";
    case "weeklyActivities":
      return "md:col-span-2 xl:col-span-3";
    default:
      return "";
  }
}

function Home() {
  const prefs = usePreferences();
  const masteryRank = useTennoProfileStore((s) => s.masteryRank);
  const mrCaps = getMasteryRankDailyCaps(masteryRank);
  const copy = getUiCopy(prefs.language);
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
      prefs.language === "pt"
        ? nextMuted
          ? "Alertas sonoros mutados (M)"
          : "Alertas sonoros ativados (M)"
        : nextMuted
          ? "Alert sounds muted (M)"
          : "Alert sounds unmuted (M)",
    );
  }, [prefs.soundMuted, prefs.language, toggleSoundMuted]);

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
  });

  const gameplayMode = prefs.gameplayMode;
  const compact = gameplayMode || prefs.density === "compact";
  const staleNotice =
    (isStale || isError || isOffline) && worldState
      ? copy.staleBanner
      : undefined;

  const visibleSections = useMemo(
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

  const renderSection = (id: SectionId) => {
    const isCollapsed = gameplayMode
      ? false
      : prefs.collapsedSections.includes(id);
    const isPinned = prefs.pinnedSections.includes(id);
    const shared: BaseSectionProps = {
      open: !isCollapsed,
      onOpenChange: (nextOpen) => prefs.setSectionCollapsed(id, !nextOpen),
      compact,
      language: prefs.language,
      pinned: isPinned,
      onTogglePin: () => prefs.toggleSectionPinned(id),
      isLoading: isLoading && !worldState,
      isError: isError && !worldState,
      errorMessage: error?.message,
      onRetry: () => void refetch(),
      isRetrying: isFetching,
      isStale: Boolean(staleNotice),
      staleLabel: staleNotice,
    };

    switch (id) {
      case "cycles":
        return (
          <Cycles
            {...shared}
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
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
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
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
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
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
            <LazyWeeklyActivities
              open={!isCollapsed}
              onOpenChange={(nextOpen) =>
                prefs.setSectionCollapsed(id, !nextOpen)
              }
              compact={compact}
              language={prefs.language}
              pinned={isPinned}
              onTogglePin={() => prefs.toggleSectionPinned(id)}
            />
          </Suspense>
        );
    }
  };

  return (
    <div id="top" className="warframe-backdrop min-h-dvh">
      {/* Sticky Topbar (ultra-lean in Gameplay Mode) */}
      <header className="glass-surface sticky top-0 z-30 border-b border-border/80">
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1680px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6",
            compact && "py-1.5",
            gameplayMode && "max-w-none px-3 py-1.5",
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {!gameplayMode && (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15">
                <img
                  src={WARFRAME_ICONS.factions.Tenno}
                  alt="Tenno Utils"
                  width={20}
                  height={20}
                  className="size-5 object-contain"
                />
              </span>
            )}
            <div className="min-w-0">
              {!gameplayMode && (
                <h1 className="truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
                  {copy.appName}
                </h1>
              )}
              <SyncStatusIndicator
                dataUpdatedAt={dataUpdatedAt}
                isFetching={isFetching}
                isError={isError}
                isOffline={isOffline}
                hasCachedData={hasCachedData}
                language={prefs.language}
              />
            </div>
          </div>

          <ResetTimers
            language={prefs.language}
            compact={compact}
            className={cn(gameplayMode ? "flex" : "hidden lg:flex")}
          />

          <div className="flex shrink-0 items-center gap-1.5">
            {!gameplayMode && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title={`Standing: ${mrCaps.standingCap.toLocaleString()} · Focus: ${mrCaps.focusCap.toLocaleString()} · Trades: ${mrCaps.tradesCap}`}
                className="hidden h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-gold/35 bg-gold/10 px-2.5 font-mono text-xs font-semibold text-gold transition-colors hover:bg-gold/18 xl:inline-flex"
              >
                {mrCaps.label}
              </button>
            )}

            <Button
              variant={gameplayMode ? "gold" : "outline"}
              size="sm"
              onClick={prefs.toggleGameplayMode}
              aria-pressed={gameplayMode}
              title={`${gameplayMode ? copy.exitGameplayMode : copy.gameplayMode} (G)`}
              className="min-h-[34px]"
            >
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {gameplayMode ? copy.exitGameplayMode : copy.gameplayMode}
              </span>
              <kbd className="hidden rounded border border-current/25 px-1 font-mono text-[10px] opacity-75 lg:inline">
                G
              </kbd>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label={copy.refresh}
              className="min-h-[34px]"
            >
              <RefreshCw
                className={cn("size-3.5", isFetching && "animate-spin")}
                aria-hidden="true"
              />
              {!gameplayMode && (
                <span className="hidden sm:inline">{copy.refresh}</span>
              )}
            </Button>

            {!gameplayMode && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCheatSheetOpen(true)}
                  aria-label="Cheat Sheet (?)"
                  title="Cheat Sheet (?)"
                  className="min-h-[34px]"
                >
                  <BookOpen className="size-3.5 text-gold" aria-hidden="true" />
                  <span className="hidden xl:inline">Cheat Sheet</span>
                  <kbd className="hidden rounded border border-current/25 px-1 font-mono text-[10px] opacity-75 lg:inline">
                    ?
                  </kbd>
                </Button>

                <WatchlistPopover
                  matches={watchlistMatches}
                  favoritesCount={prefs.favorites.length}
                  language={prefs.language}
                  onOpenSettings={() => setSettingsOpen(true)}
                />

                <Button
                  variant="outline"
                  size="icon"
                  onClick={prefs.toggleSoundMuted}
                  aria-label={
                    prefs.soundMuted
                      ? prefs.language === "pt"
                        ? "Ativar som de alertas"
                        : "Unmute alert sounds"
                      : prefs.language === "pt"
                        ? "Silenciar som de alertas"
                        : "Mute alert sounds"
                  }
                  title={
                    prefs.soundMuted
                      ? prefs.language === "pt"
                        ? "Alertas silenciados"
                        : "Alerts muted"
                      : prefs.language === "pt"
                        ? "Som de alertas ativo"
                        : "Alert sound on"
                  }
                >
                  {prefs.soundMuted ? (
                    <VolumeX
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  ) : (
                    <Volume2
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    prefs.setLanguage(prefs.language === "pt" ? "en" : "pt")
                  }
                  aria-label={
                    prefs.language === "pt"
                      ? "Mudar idioma para inglês"
                      : "Switch language to Portuguese"
                  }
                  title={prefs.language === "pt" ? "PT → EN" : "EN → PT"}
                  className="hidden sm:inline-flex"
                >
                  <Globe className="size-4" aria-hidden="true" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    prefs.setDensity(compact ? "comfortable" : "compact")
                  }
                  aria-label={
                    compact
                      ? prefs.language === "pt"
                        ? "Modo confortável"
                        : "Comfortable mode"
                      : prefs.language === "pt"
                        ? "Modo compacto"
                        : "Compact mode"
                  }
                  title={
                    compact
                      ? prefs.language === "pt"
                        ? "Modo confortável"
                        : "Comfortable mode"
                      : prefs.language === "pt"
                        ? "Modo compacto"
                        : "Compact mode"
                  }
                  className="hidden md:inline-flex"
                >
                  {compact ? (
                    <Maximize2 className="size-4" aria-hidden="true" />
                  ) : (
                    <Minimize2 className="size-4" aria-hidden="true" />
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    prefs.setTheme(prefs.theme === "dark" ? "light" : "dark")
                  }
                  aria-label={
                    prefs.theme === "dark"
                      ? prefs.language === "pt"
                        ? "Ativar tema claro"
                        : "Switch to light theme"
                      : prefs.language === "pt"
                        ? "Ativar tema escuro"
                        : "Switch to dark theme"
                  }
                  className="hidden sm:inline-flex"
                >
                  {prefs.theme === "dark" ? (
                    <Sun className="size-4" aria-hidden="true" />
                  ) : (
                    <Moon className="size-4" aria-hidden="true" />
                  )}
                </Button>
              </>
            )}

            <Button
              variant="default"
              size="sm"
              onClick={() => setSettingsOpen(true)}
              aria-label={copy.settings}
              className="min-h-[34px]"
            >
              <Settings2 className="size-4" aria-hidden="true" />
              {!gameplayMode && (
                <span className="hidden md:inline">{copy.settings}</span>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main
        className={cn(
          "mx-auto flex w-full max-w-[1680px] flex-col gap-4 px-3 pt-4 sm:px-6 sm:pt-6",
          compact && "gap-3",
          gameplayMode && "max-w-none gap-2.5 px-3 py-2.5",
        )}
      >
        {/* Focus Layout Profile Switcher + Global Quick Search (/) */}
        {!gameplayMode && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={
                prefs.language === "pt"
                  ? "Perfis de layout"
                  : "Layout focus presets"
              }
            >
              {LAYOUT_PROFILES.map((profile) => {
                const active = prefs.layoutProfile === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => prefs.setLayoutProfile(profile.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      active
                        ? "border-primary/55 bg-primary/15 text-primary"
                        : "border-border/80 bg-card/70 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {prefs.language === "pt"
                      ? profile.labelPt
                      : profile.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                ref={quickSearchRef}
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder={
                  prefs.language === "pt"
                    ? "Busca rápida de painéis (/)"
                    : "Quick filter cards (/)"
                }
                aria-label={
                  prefs.language === "pt"
                    ? "Busca rápida global"
                    : "Global quick search"
                }
                className="h-8 w-full rounded-lg border border-input bg-card/80 pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              />
              {quickSearch.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuickSearch("")}
                  aria-label={
                    prefs.language === "pt" ? "Limpar busca" : "Clear search"
                  }
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Compact UTC Reset Timers on smaller viewports */}
        {!gameplayMode && (
          <ResetTimers
            language={prefs.language}
            compact={compact}
            className="lg:hidden"
          />
        )}

        {/* Global Status Banners */}
        {isOffline && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-xs font-medium text-warning sm:text-sm"
          >
            <WifiOff className="size-4 shrink-0" aria-hidden="true" />
            <span>{copy.offlineBanner}</span>
          </div>
        )}

        {isError && worldState && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive sm:text-sm"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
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

        {/* Responsive Fluid Dashboard Grid */}
        <div
          className={cn(
            "grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3",
            compact && "gap-3",
            gameplayMode && "gap-2.5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
          )}
        >
          {visibleSections.map((sectionId) => (
            <div
              key={sectionId}
              className={cn(
                "min-w-0",
                getSectionSpanClass(sectionId, gameplayMode),
              )}
            >
              {renderSection(sectionId)}
            </div>
          ))}
        </div>

        {visibleSections.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
            <p className="text-base font-semibold text-foreground">
              {prefs.language === "pt"
                ? "Todas as seções estão ocultas"
                : "All sections are hidden"}
            </p>
            <Button onClick={() => setSettingsOpen(true)}>
              <Settings2 className="size-4" />
              {copy.settings}
            </Button>
          </div>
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
      {!gameplayMode && <MobileNav language={prefs.language} />}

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
