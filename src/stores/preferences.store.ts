import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  API_CONFIG,
  SUPPORTED_LANGUAGES,
  detectDefaultLanguage,
} from "@/lib/api/config";
import type { SupportedLanguage } from "@/lib/api/config";
import type { LayoutProfileId } from "@/data/layout-presets";
import type { FissureDifficulty } from "@/utils/fissureFilters";

export const SECTION_IDS = [
  "cycles",
  "fissures",
  "voidTrader",
  "varzia",
  "steelPath",
  "duviriCircuit",
  "farmWishlist",
  "foundry",
  "trade",
  "adversary",
  "helminth",
  "weaponsTracker",
  "alerts",
  "invasions",
  "sortie",
  "archonHunt",
  "arbitration",
  "nightwave",
  "archimedeas",
  "events",
  "weeklyActivities",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export type ThemeMode = "dark" | "light";
export type ThemePreset = "vitruvian" | "stalker" | "corpus";
export type DensityMode = "comfortable" | "compact";
export type DashboardView = "live" | "endgame" | "progress";

export const DEFAULT_PINNED_SECTIONS: SectionId[] = [
  "cycles",
  "fissures",
  "voidTrader",
  "steelPath",
  "weeklyActivities",
];

export const POLL_INTERVAL_OPTIONS = [
  { value: 30_000, labelPt: "30 segundos", labelEn: "30 seconds" },
  { value: 60_000, labelPt: "1 minuto", labelEn: "1 minute" },
  { value: 120_000, labelPt: "2 minutos", labelEn: "2 minutes" },
  { value: 300_000, labelPt: "5 minutos", labelEn: "5 minutes" },
  { value: 0, labelPt: "Manual", labelEn: "Manual" },
] as const;

export const PREFERENCES_SCHEMA_VERSION = 3;
export const PREFERENCES_STORAGE_KEY = "tenno_utils_preferences";

const SectionIdSchema = z.enum(SECTION_IDS);
const FissureDifficultySchema = z.enum(["all", "normal", "steelPath"]);

export const FissureFiltersSchema = z.object({
  difficulty: FissureDifficultySchema.catch("all"),
  includeStorms: z.boolean().catch(false),
  tiers: z.array(z.string()).catch([]),
  missionTypes: z.array(z.string()).catch([]),
  fastFarmOnly: z.boolean().catch(false),
  omniaOnly: z.boolean().catch(false),
});

export const FissureAlertRuleSchema = z.object({
  enabled: z.boolean().catch(false),
  difficulty: FissureDifficultySchema.catch("all"),
  omniaOnly: z.boolean().catch(false),
  missionTypes: z.array(z.string()).catch([]),
  tiers: z.array(z.string()).catch([]),
});

export const AlertRulesSchema = z.object({
  cetusNightLeadMinutes: z.number().int().min(0).max(60).catch(5),
  fissureAlert: FissureAlertRuleSchema.catch({
    enabled: false,
    difficulty: "all",
    omniaOnly: false,
    missionTypes: [],
    tiers: [],
  }),
});

export const PreferencesDataSchema = z.object({
  theme: z.enum(["dark", "light"]).catch("dark"),
  themePreset: z.enum(["vitruvian", "stalker", "corpus"]).catch("vitruvian"),
  language: z.enum(SUPPORTED_LANGUAGES).catch("en"),
  density: z.enum(["comfortable", "compact"]).catch("comfortable"),
  gameplayMode: z.boolean().catch(false),
  activeView: z.enum(["live", "endgame", "progress"]).catch("live"),
  layoutProfile: z
    .enum(["full", "relicFarm", "resetEndgame", "openWorld"])
    .catch("full"),
  pollIntervalMs: z
    .number()
    .refine(
      (v) => POLL_INTERVAL_OPTIONS.some((opt) => opt.value === v),
      "Invalid poll interval",
    )
    .catch(API_CONFIG.defaultPollIntervalMs),
  sectionOrder: z.array(SectionIdSchema).catch([...SECTION_IDS]),
  hiddenSections: z.array(SectionIdSchema).catch([]),
  collapsedSections: z.array(SectionIdSchema).catch([]),
  pinnedSections: z
    .array(SectionIdSchema)
    .catch([...DEFAULT_PINNED_SECTIONS]),
  fissureFilters: FissureFiltersSchema.catch({
    difficulty: "all",
    includeStorms: false,
    tiers: [],
    missionTypes: [],
    fastFarmOnly: false,
    omniaOnly: false,
  }),
  invasionFilters: z
    .object({
      factions: z.array(z.string()).catch([]),
      rewardQuery: z.string().catch(""),
    })
    .catch({ factions: [], rewardQuery: "" }),
  favorites: z.array(z.string()).catch([]),
  notificationsEnabled: z.boolean().catch(false),
  soundMuted: z.boolean().catch(false),
  alertRules: AlertRulesSchema.catch({
    cetusNightLeadMinutes: 5,
    fissureAlert: {
      enabled: false,
      difficulty: "all",
      omniaOnly: false,
      missionTypes: [],
      tiers: [],
    },
  }),
});

export type PreferencesData = z.infer<typeof PreferencesDataSchema>;
export type AlertRules = z.infer<typeof AlertRulesSchema>;
export type FissureAlertRule = z.infer<typeof FissureAlertRuleSchema>;

export function createDefaultPreferences(
  language: SupportedLanguage = detectDefaultLanguage(),
): PreferencesData {
  return {
    theme: "dark",
    themePreset: "vitruvian",
    language,
    density: "comfortable",
    gameplayMode: false,
    activeView: "live",
    layoutProfile: "full",
    pollIntervalMs: API_CONFIG.defaultPollIntervalMs,
    sectionOrder: [...SECTION_IDS],
    hiddenSections: [],
    collapsedSections: [],
    pinnedSections: [...DEFAULT_PINNED_SECTIONS],
    fissureFilters: {
      difficulty: "all",
      includeStorms: false,
      tiers: [],
      missionTypes: [],
      fastFarmOnly: false,
      omniaOnly: false,
    },
    invasionFilters: {
      factions: [],
      rewardQuery: "",
    },
    favorites: [],
    notificationsEnabled: false,
    soundMuted: false,
    alertRules: {
      cetusNightLeadMinutes: 5,
      fissureAlert: {
        enabled: false,
        difficulty: "all",
        omniaOnly: false,
        missionTypes: [],
        tiers: [],
      },
    },
  };
}

function normalizeSectionOrder(order: SectionId[]): SectionId[] {
  const unique = new Set<SectionId>();
  const result: SectionId[] = [];
  for (const id of order) {
    if (SECTION_IDS.includes(id) && !unique.has(id)) {
      unique.add(id);
      result.push(id);
    }
  }
  for (const id of SECTION_IDS) {
    if (!unique.has(id)) {
      result.push(id);
    }
  }
  return result;
}

function normalizeFavorites(items: string[]): string[] {
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(trimmed);
    }
  }
  return clean;
}

/**
 * Safely migrates and validates persisted or imported preferences from any
 * schema version (including partial/legacy v0/v1 objects) into the latest v2 shape.
 */
export function migratePreferences(
  raw: unknown,
  _fromVersion?: number,
): PreferencesData {
  const defaults = createDefaultPreferences();
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  const candidate = (
    "preferences" in raw &&
    raw.preferences &&
    typeof raw.preferences === "object"
      ? raw.preferences
      : raw
  ) as Record<string, unknown>;

  // Migrate v1 fissureFilters ({ tab, tiers }) into v2 shape
  let migratedFissureFilters = candidate.fissureFilters;
  if (
    migratedFissureFilters &&
    typeof migratedFissureFilters === "object" &&
    "tab" in migratedFissureFilters &&
    !("difficulty" in migratedFissureFilters)
  ) {
    const legacy = migratedFissureFilters as {
      tab?: string;
      tiers?: unknown;
    };
    migratedFissureFilters = {
      difficulty: legacy.tab === "steelPath" ? "steelPath" : "all",
      includeStorms: legacy.tab === "voidStorm",
      tiers: Array.isArray(legacy.tiers) ? legacy.tiers : [],
      missionTypes: [],
      fastFarmOnly: false,
      omniaOnly: false,
    };
  }

  const merged = {
    ...defaults,
    ...candidate,
    fissureFilters: migratedFissureFilters ?? defaults.fissureFilters,
  };

  const parsed = PreferencesDataSchema.parse(merged);

  return {
    ...parsed,
    sectionOrder: normalizeSectionOrder(parsed.sectionOrder),
    hiddenSections: [...new Set(parsed.hiddenSections)],
    collapsedSections: [...new Set(parsed.collapsedSections)],
    pinnedSections: [...new Set(parsed.pinnedSections)],
    favorites: normalizeFavorites(parsed.favorites),
  };
}

export interface PreferencesExportPayload {
  schemaVersion: number;
  exportedAt: string;
  preferences: PreferencesData;
}

export function serializePreferences(data: PreferencesData): string {
  const payload: PreferencesExportPayload = {
    schemaVersion: PREFERENCES_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    preferences: data,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedPreferences(
  json: string,
): { ok: true; data: PreferencesData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Invalid JSON object" };
    }
    const version =
      "schemaVersion" in parsed && typeof parsed.schemaVersion === "number"
        ? parsed.schemaVersion
        : 0;
    const data = migratePreferences(parsed, version);
    return { ok: true, data };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to parse JSON",
    };
  }
}

export interface PreferencesStore extends PreferencesData {
  setTheme: (theme: ThemeMode) => void;
  setThemePreset: (preset: ThemePreset) => void;
  setLanguage: (language: SupportedLanguage) => void;
  setDensity: (density: DensityMode) => void;
  setGameplayMode: (enabled: boolean) => void;
  toggleGameplayMode: () => void;
  setActiveView: (view: DashboardView) => void;
  setLayoutProfile: (profile: LayoutProfileId) => void;
  setPollIntervalMs: (intervalMs: number) => void;
  toggleSectionVisibility: (id: SectionId) => void;
  toggleSectionCollapsed: (id: SectionId) => void;
  setSectionCollapsed: (id: SectionId, collapsed: boolean) => void;
  toggleSectionPinned: (id: SectionId) => void;
  moveSection: (id: SectionId, direction: "up" | "down") => void;
  reorderSections: (fromId: SectionId, toId: SectionId) => void;
  setFissureDifficulty: (difficulty: FissureDifficulty) => void;
  toggleFissureStorms: () => void;
  toggleFissureTier: (tier: string) => void;
  toggleFissureMissionType: (missionType: string) => void;
  toggleFissureFastFarm: () => void;
  toggleFissureOmniaOnly: () => void;
  resetFissureFilters: () => void;
  toggleInvasionFaction: (faction: string) => void;
  setInvasionRewardQuery: (query: string) => void;
  resetInvasionFilters: () => void;
  addFavorite: (term: string) => void;
  removeFavorite: (term: string) => void;
  toggleFavorite: (term: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setSoundMuted: (muted: boolean) => void;
  toggleSoundMuted: () => void;
  setCetusNightLeadMinutes: (minutes: number) => void;
  updateFissureAlertRule: (patch: Partial<FissureAlertRule>) => void;
  resetPreferences: () => void;
  importPreferences: (
    json: string,
  ) => { ok: true } | { ok: false; error: string };
  exportPreferences: () => string;
}

function extractPreferencesData(state: PreferencesStore): PreferencesData {
  return {
    theme: state.theme,
    themePreset: state.themePreset,
    language: state.language,
    density: state.density,
    gameplayMode: state.gameplayMode,
    activeView: state.activeView,
    layoutProfile: state.layoutProfile,
    pollIntervalMs: state.pollIntervalMs,
    sectionOrder: state.sectionOrder,
    hiddenSections: state.hiddenSections,
    collapsedSections: state.collapsedSections,
    pinnedSections: state.pinnedSections,
    fissureFilters: state.fissureFilters,
    invasionFilters: state.invasionFilters,
    favorites: state.favorites,
    notificationsEnabled: state.notificationsEnabled,
    soundMuted: state.soundMuted,
    alertRules: state.alertRules,
  };
}

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set, get) => ({
      ...createDefaultPreferences(),

      setTheme: (theme) => set({ theme }),
      setThemePreset: (themePreset) => set({ themePreset }),
      setLanguage: (language) => set({ language }),
      setDensity: (density) => set({ density }),
      setGameplayMode: (gameplayMode) => set({ gameplayMode }),
      toggleGameplayMode: () =>
        set((state) => ({ gameplayMode: !state.gameplayMode })),
      setActiveView: (activeView) => set({ activeView }),
      setLayoutProfile: (layoutProfile) => set({ layoutProfile }),
      setPollIntervalMs: (pollIntervalMs) => set({ pollIntervalMs }),

      toggleSectionVisibility: (id) =>
        set((state) => {
          const isHidden = state.hiddenSections.includes(id);
          return {
            hiddenSections: isHidden
              ? state.hiddenSections.filter((item) => item !== id)
              : [...state.hiddenSections, id],
          };
        }),

      toggleSectionCollapsed: (id) =>
        set((state) => {
          const isCollapsed = state.collapsedSections.includes(id);
          return {
            collapsedSections: isCollapsed
              ? state.collapsedSections.filter((item) => item !== id)
              : [...state.collapsedSections, id],
          };
        }),

      setSectionCollapsed: (id, collapsed) =>
        set((state) => {
          const exists = state.collapsedSections.includes(id);
          if (collapsed && !exists) {
            return { collapsedSections: [...state.collapsedSections, id] };
          }
          if (!collapsed && exists) {
            return {
              collapsedSections: state.collapsedSections.filter(
                (item) => item !== id,
              ),
            };
          }
          return state;
        }),

      toggleSectionPinned: (id) =>
        set((state) => {
          const isPinned = state.pinnedSections.includes(id);
          return {
            pinnedSections: isPinned
              ? state.pinnedSections.filter((item) => item !== id)
              : [...state.pinnedSections, id],
          };
        }),

      moveSection: (id, direction) =>
        set((state) => {
          const index = state.sectionOrder.indexOf(id);
          if (index === -1) return state;
          const targetIndex = direction === "up" ? index - 1 : index + 1;
          if (targetIndex < 0 || targetIndex >= state.sectionOrder.length) {
            return state;
          }
          const next = [...state.sectionOrder];
          const [moved] = next.splice(index, 1);
          next.splice(targetIndex, 0, moved);
          return { sectionOrder: next };
        }),

      reorderSections: (fromId, toId) =>
        set((state) => {
          if (fromId === toId) return state;
          const fromIndex = state.sectionOrder.indexOf(fromId);
          const toIndex = state.sectionOrder.indexOf(toId);
          if (fromIndex === -1 || toIndex === -1) return state;
          const next = [...state.sectionOrder];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return { sectionOrder: next };
        }),

      setFissureDifficulty: (difficulty) =>
        set((state) => ({
          fissureFilters: { ...state.fissureFilters, difficulty },
        })),

      toggleFissureStorms: () =>
        set((state) => ({
          fissureFilters: {
            ...state.fissureFilters,
            includeStorms: !state.fissureFilters.includeStorms,
          },
        })),

      toggleFissureTier: (tier) =>
        set((state) => {
          const exists = state.fissureFilters.tiers.includes(tier);
          return {
            fissureFilters: {
              ...state.fissureFilters,
              tiers: exists
                ? state.fissureFilters.tiers.filter((t) => t !== tier)
                : [...state.fissureFilters.tiers, tier],
            },
          };
        }),

      toggleFissureMissionType: (missionType) =>
        set((state) => {
          const exists = state.fissureFilters.missionTypes.includes(missionType);
          return {
            fissureFilters: {
              ...state.fissureFilters,
              missionTypes: exists
                ? state.fissureFilters.missionTypes.filter(
                    (m) => m !== missionType,
                  )
                : [...state.fissureFilters.missionTypes, missionType],
            },
          };
        }),

      toggleFissureFastFarm: () =>
        set((state) => ({
          fissureFilters: {
            ...state.fissureFilters,
            fastFarmOnly: !state.fissureFilters.fastFarmOnly,
          },
        })),

      toggleFissureOmniaOnly: () =>
        set((state) => ({
          fissureFilters: {
            ...state.fissureFilters,
            omniaOnly: !state.fissureFilters.omniaOnly,
          },
        })),

      resetFissureFilters: () =>
        set({
          fissureFilters: {
            difficulty: "all",
            includeStorms: false,
            tiers: [],
            missionTypes: [],
            fastFarmOnly: false,
            omniaOnly: false,
          },
        }),

      toggleInvasionFaction: (faction) =>
        set((state) => {
          const exists = state.invasionFilters.factions.includes(faction);
          return {
            invasionFilters: {
              ...state.invasionFilters,
              factions: exists
                ? state.invasionFilters.factions.filter((f) => f !== faction)
                : [...state.invasionFilters.factions, faction],
            },
          };
        }),

      setInvasionRewardQuery: (rewardQuery) =>
        set((state) => ({
          invasionFilters: { ...state.invasionFilters, rewardQuery },
        })),

      resetInvasionFilters: () =>
        set({
          invasionFilters: { factions: [], rewardQuery: "" },
        }),

      addFavorite: (term) =>
        set((state) => ({
          favorites: normalizeFavorites([...state.favorites, term]),
        })),

      removeFavorite: (term) =>
        set((state) => {
          const lower = term.toLowerCase();
          return {
            favorites: state.favorites.filter(
              (item) => item.toLowerCase() !== lower,
            ),
          };
        }),

      toggleFavorite: (term) => {
        const lower = term.trim().toLowerCase();
        if (!lower) return;
        const exists = get().favorites.some(
          (item) => item.toLowerCase() === lower,
        );
        if (exists) {
          get().removeFavorite(term);
        } else {
          get().addFavorite(term);
        }
      },

      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),

      setSoundMuted: (soundMuted) => set({ soundMuted }),
      toggleSoundMuted: () =>
        set((state) => ({ soundMuted: !state.soundMuted })),

      setCetusNightLeadMinutes: (minutes) =>
        set((state) => ({
          alertRules: {
            ...state.alertRules,
            cetusNightLeadMinutes: Math.max(0, Math.min(60, Math.floor(minutes))),
          },
        })),

      updateFissureAlertRule: (patch) =>
        set((state) => ({
          alertRules: {
            ...state.alertRules,
            fissureAlert: {
              ...state.alertRules.fissureAlert,
              ...patch,
            },
          },
        })),

      resetPreferences: () => set(createDefaultPreferences()),

      importPreferences: (json) => {
        const result = parseImportedPreferences(json);
        if (!result.ok) return result;
        set(result.data);
        return { ok: true };
      },

      exportPreferences: () =>
        serializePreferences(extractPreferencesData(get())),
    }),
    {
      name: PREFERENCES_STORAGE_KEY,
      version: PREFERENCES_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState, version) =>
        migratePreferences(persistedState, version),
      // Always normalize on hydration so newly added SECTION_IDS appear even
      // when persisted storage shares the current schema version.
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...migratePreferences(persistedState),
      }),
      partialize: (state) => extractPreferencesData(state),
    },
  ),
);
