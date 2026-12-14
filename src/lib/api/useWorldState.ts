import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchWorldState } from "./client";
import type { ApiError } from "./client";
import { API_CONFIG } from "./config";
import type { SupportedLanguage } from "./config";
import { parseWorldState } from "./schemas";
import type { WorldState } from "./schemas";

interface CachedSnapshot {
  version: 3;
  language: SupportedLanguage;
  fetchedAt: number;
  data: WorldState;
}

function getCacheKey(language: SupportedLanguage): string {
  return `${API_CONFIG.cacheKeyPrefix}_${language}`;
}

function getPreferredStorage(): Storage | null {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Fallback below
  }
  try {
    if (typeof sessionStorage !== "undefined") return sessionStorage;
  } catch {
    // No storage available
  }
  return null;
}

function readCachedSnapshot(language: SupportedLanguage): CachedSnapshot | null {
  const storage = getPreferredStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(getCacheKey(language));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedSnapshot>;
    if (
      parsed.version !== 3 ||
      parsed.language !== language ||
      typeof parsed.fetchedAt !== "number" ||
      !parsed.data
    ) {
      return null;
    }
    return {
      version: 3,
      language,
      fetchedAt: parsed.fetchedAt,
      data: parseWorldState(parsed.data),
    };
  } catch {
    return null;
  }
}

function writeCachedSnapshot(
  language: SupportedLanguage,
  data: WorldState,
  fetchedAt: number,
): void {
  const storage = getPreferredStorage();
  if (!storage) return;
  try {
    const snapshot: CachedSnapshot = {
      version: 3,
      language,
      fetchedAt,
      data,
    };
    storage.setItem(getCacheKey(language), JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

function useDocumentVisibility(): boolean {
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== "undefined"
      ? document.visibilityState === "visible"
      : true,
  );

  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(document.visibilityState === "visible");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return isVisible;
}

export interface UseWorldStateOptions {
  language?: SupportedLanguage;
  pollIntervalMs?: number;
  enabled?: boolean;
}

export interface UseWorldStateResult {
  data: WorldState | undefined;
  error: ApiError | Error | null;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  isStale: boolean;
  isOffline: boolean;
  hasCachedData: boolean;
  dataUpdatedAt: number;
  refetch: () => Promise<unknown>;
}

export function useWorldState({
  language = "en",
  pollIntervalMs = API_CONFIG.defaultPollIntervalMs,
  enabled = true,
}: UseWorldStateOptions = {}): UseWorldStateResult {
  const isOnline = useOnlineStatus();
  const isVisible = useDocumentVisibility();

  const cached = useMemo(() => readCachedSnapshot(language), [language]);

  const query = useQuery<WorldState, ApiError | Error>({
    queryKey: ["worldState", language],
    queryFn: async ({ signal }) => {
      const data = await fetchWorldState({ language, signal });
      writeCachedSnapshot(language, data, Date.now());
      return data;
    },
    enabled,
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.fetchedAt,
    placeholderData: keepPreviousData,
    staleTime:
      pollIntervalMs > 0
        ? Math.min(API_CONFIG.staleTimeMs, pollIntervalMs)
        : API_CONFIG.staleTimeMs,
    gcTime: API_CONFIG.gcTimeMs,
    refetchInterval:
      isVisible && isOnline && pollIntervalMs > 0 ? pollIntervalMs : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  // Trigger an immediate refresh when returning to a stale tab
  useEffect(() => {
    if (isVisible && isOnline && query.isStale && !query.isFetching) {
      void query.refetch();
    }
  }, [isVisible, isOnline, query.isStale, query.isFetching, query.refetch]);

  return {
    data: query.data,
    error: query.error ?? null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    isStale: query.isStale,
    isOffline: !isOnline,
    hasCachedData: Boolean(query.data),
    dataUpdatedAt: query.dataUpdatedAt,
    refetch: query.refetch,
  };
}
