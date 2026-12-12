import { Suspense, lazy, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Globe,
  Maximize2,
  Minimize2,
  Moon,
  RefreshCw,
  Settings2,
  Sun,
  WifiOff,
} from "lucide-react";

import { Alerts } from "./-components/Alerts";
import { Arbitration } from "./-components/Arbitration";
import { ArchonHunts } from "./-components/ArchonHunts";
import { Cycles } from "./-components/Cycles";
import { Events } from "./-components/Events";
import { Fissures } from "./-components/Fissures";
import { Footer } from "./-components/Footer";
import { Invasions } from "./-components/Invasions";
import { MobileNav } from "./-components/MobileNav";
import { Sortie } from "./-components/Sortie";
import { SteelPath } from "./-components/SteelPath";
import { VoidTrader } from "./-components/VoidTrader";
import { WatchlistPopover } from "./-components/WatchlistPopover";
import type { BaseSectionProps } from "./-components/section.types";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/useNow";
import { usePreferences } from "@/hooks/usePreferences";
import { useWatchlistNotifications } from "@/hooks/useWatchlistNotifications";
import { useWorldState } from "@/lib/api";
import { getUiCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";
import type { SectionId } from "@/stores/preferences.store";
import { formatRelativeAge } from "@/utils/countdown";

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

function getSectionSpanClass(id: SectionId): string {
  switch (id) {
    case "cycles":
    case "fissures":
    case "invasions":
    case "voidTrader":
      return "md:col-span-2";
    case "weeklyActivities":
      return "md:col-span-2 xl:col-span-3";
    default:
      return "";
  }
}

function Home() {
  const prefs = usePreferences();
  const copy = getUiCopy(prefs.language);
  const now = useNow();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    data: worldState,
    error,
    isLoading,
    isFetching,
    isError,
    isStale,
    isOffline,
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
  );

  const compact = prefs.density === "compact";
  const relativeAge = formatRelativeAge(dataUpdatedAt, now, prefs.language);
  const staleNotice =
    isStale && worldState ? `${copy.staleBanner} (${relativeAge})` : undefined;

  const visibleSections = prefs.sectionOrder.filter(
    (id) => !prefs.hiddenSections.includes(id),
  );

  const renderSection = (id: SectionId) => {
    const isCollapsed = prefs.collapsedSections.includes(id);
    const shared: BaseSectionProps = {
      open: !isCollapsed,
      onOpenChange: (nextOpen) => prefs.setSectionCollapsed(id, !nextOpen),
      compact,
      language: prefs.language,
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
            />
          </Suspense>
        );
    }
  };

  return (
    <div id="top" className="warframe-backdrop min-h-dvh">
      {/* Sticky Topbar */}
      <header className="glass-surface sticky top-0 z-30 border-b border-border/80">
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1680px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6",
            compact && "py-2",
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15">
              <img
                src={WARFRAME_ICONS.factions.Tenno}
                alt="Tenno Utils"
                width={20}
                height={20}
                className="size-5 object-contain"
              />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
                {copy.appName}
              </h1>
              <p
                aria-live="polite"
                className="truncate text-[11px] text-muted-foreground sm:text-xs"
              >
                {relativeAge}
                {isFetching && worldState ? ` · ${copy.refreshing}` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label={copy.refresh}
              className="min-h-[36px]"
            >
              <RefreshCw
                className={cn("size-3.5", isFetching && "animate-spin")}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{copy.refresh}</span>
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

            <Button
              variant="default"
              size="sm"
              onClick={() => setSettingsOpen(true)}
              aria-label={copy.settings}
              className="min-h-[36px]"
            >
              <Settings2 className="size-4" aria-hidden="true" />
              <span className="hidden md:inline">{copy.settings}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main
        className={cn(
          "mx-auto flex w-full max-w-[1680px] flex-col gap-4 px-3 pt-4 sm:px-6 sm:pt-6",
          compact && "gap-3",
        )}
      >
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
                {error?.message ?? copy.errorFallback} · {copy.staleBanner} (
                {relativeAge})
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
          )}
        >
          {visibleSections.map((sectionId) => (
            <div
              key={sectionId}
              className={cn("min-w-0", getSectionSpanClass(sectionId))}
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

      <Footer language={prefs.language} />
      <MobileNav language={prefs.language} />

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
