import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/api/client";
import {
  filterHelminthWarframes,
  getFallbackHelminthCatalog,
} from "@/utils/helminthCatalog";
import type { HelminthCatalogEntry } from "@/utils/helminthCatalog";
import { filterCommonWeapons } from "@/utils/weaponsCatalog";
import type { WeaponCatalogEntry, WeaponCategory } from "@/utils/weaponsCatalog";

export const WFCD_ITEMS_BASE_URL =
  "https://raw.githubusercontent.com/WFCD/warframe-items/master/data/json";

const DAY_MS = 24 * 60 * 60 * 1000;
const HELMINTH_CACHE_KEY = "tenno_utils_wfcd_helminth_v1";
const WEAPONS_CACHE_KEY = "tenno_utils_wfcd_weapons_v1";

interface CachedCatalog<T> {
  version: 1;
  fetchedAt: number;
  data: T;
}

function readCatalogCache<T>(key: string): CachedCatalog<T> | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCatalog<T>>;
    if (
      parsed.version !== 1 ||
      typeof parsed.fetchedAt !== "number" ||
      !Array.isArray(parsed.data)
    ) {
      return null;
    }
    return parsed as CachedCatalog<T>;
  } catch {
    return null;
  }
}

function writeCatalogCache<T>(key: string, data: T): void {
  try {
    if (typeof localStorage === "undefined") return;
    const payload: CachedCatalog<T> = {
      version: 1,
      fetchedAt: Date.now(),
      data,
    };
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function useHelminthCatalog() {
  const fallback = useMemo(() => getFallbackHelminthCatalog(), []);
  const cached = useMemo(
    () => readCatalogCache<HelminthCatalogEntry[]>(HELMINTH_CACHE_KEY),
    [],
  );

  const query = useQuery<HelminthCatalogEntry[]>({
    queryKey: ["wfcdCatalog", "helminth"],
    queryFn: async ({ signal }) => {
      const raw = await fetchJson<unknown>(
        `${WFCD_ITEMS_BASE_URL}/Warframes.json`,
        { signal, timeoutMs: 20_000 },
      );
      const filtered = filterHelminthWarframes(raw);
      writeCatalogCache(HELMINTH_CACHE_KEY, filtered);
      return filtered;
    },
    initialData: cached?.data ?? fallback,
    initialDataUpdatedAt: cached?.fetchedAt ?? 0,
    staleTime: DAY_MS,
    gcTime: 7 * DAY_MS,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  return {
    warframes: query.data,
    isFetching: query.isFetching,
    isError: query.isError,
  };
}

const WEAPON_CATEGORIES: readonly WeaponCategory[] = [
  "Primary",
  "Secondary",
  "Melee",
];

export function useWeaponsCatalog() {
  const cached = useMemo(
    () => readCatalogCache<WeaponCatalogEntry[]>(WEAPONS_CACHE_KEY),
    [],
  );

  const query = useQuery<WeaponCatalogEntry[]>({
    queryKey: ["wfcdCatalog", "weapons"],
    queryFn: async ({ signal }) => {
      const responses = await Promise.all(
        WEAPON_CATEGORIES.map(async (cat) => {
          const raw = await fetchJson<unknown>(
            `${WFCD_ITEMS_BASE_URL}/${cat}.json`,
            { signal, timeoutMs: 25_000 },
          );
          return Array.isArray(raw) ? filterCommonWeapons(raw, cat) : [];
        }),
      );

      const merged = responses
        .flat()
        .sort((a, b) => a.name.localeCompare(b.name));

      if (merged.length > 0) {
        writeCatalogCache(WEAPONS_CACHE_KEY, merged);
      }
      return merged;
    },
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.fetchedAt,
    staleTime: DAY_MS,
    gcTime: 7 * DAY_MS,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  return {
    weapons: query.data ?? [],
    isLoading: query.isLoading && !query.data,
    isFetching: query.isFetching,
    isError: query.isError && !query.data,
    error: query.error,
    refetch: query.refetch,
  };
}
