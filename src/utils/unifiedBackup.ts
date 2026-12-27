import { z } from "zod";
import {
  createDefaultEconomyState,
  normalizeEconomyState,
  useEconomyStore,
} from "@/stores/economy.store";
import type { EconomyData } from "@/stores/economy.store";
import {
  migratePreferences,
  usePreferencesStore,
} from "@/stores/preferences.store";
import type { PreferencesData } from "@/stores/preferences.store";
import {
  createDefaultSessionTools,
  normalizeSessionTools,
  useSessionToolsStore,
} from "@/stores/sessionTools.store";
import type { SessionToolsData } from "@/stores/sessionTools.store";
import {
  createDefaultTennoProfile,
  normalizeTennoProfile,
  useTennoProfileStore,
} from "@/stores/tennoProfile.store";
import type { TennoProfileData } from "@/stores/tennoProfile.store";
import {
  migrateChecklistState,
  useWeeklyActivitiesStore,
} from "@/stores/weeklyActivities.store";
import {
  createDefaultWeaponsState,
  normalizeWeaponsState,
  useWeaponsStore,
} from "@/stores/weapons.store";
import type { WeaponsData } from "@/stores/weapons.store";
import type { ChecklistDataState } from "@/types/weeklyActivities.types";

export const UNIFIED_BACKUP_SCHEMA_VERSION = 3;

export interface UnifiedBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  preferences: PreferencesData;
  checklists: ChecklistDataState;
  tennoProfile: TennoProfileData;
  sessionTools: SessionToolsData;
  economy: EconomyData;
  weapons: WeaponsData;
}

const StrictImportTennoProfileSchema = z.object({
  masteryRank: z.number().int().min(0).max(34).optional(),
  wishlist: z.array(z.record(z.string(), z.unknown())).optional(),
  subsumedWarframes: z.array(z.string()).optional(),
});

const StrictImportSessionToolsSchema = z.object({
  foundryItems: z.array(z.record(z.string(), z.unknown())).optional(),
  adversary: z.record(z.string(), z.unknown()).optional(),
});

const StrictImportEconomySchema = z.object({
  nightwaveWeekKey: z.string().optional(),
  completedNightwaveIds: z.array(z.string()).optional(),
  sessionPlatinum: z.number().int().optional(),
  tradeListings: z.array(z.record(z.string(), z.unknown())).optional(),
});

const StrictImportWeaponsSchema = z.object({
  progress: z
    .record(
      z.string(),
      z.object({
        completed: z.boolean().optional(),
        ownedParts: z.array(z.string()).optional(),
      }),
    )
    .optional(),
});

const UnifiedBackupEnvelopeSchema = z.object({
  schemaVersion: z.number().int().min(1).optional(),
  exportedAt: z.string().optional(),
  preferences: z.record(z.string(), z.unknown()).optional(),
  checklists: z.record(z.string(), z.unknown()).optional(),
  checklist: z.record(z.string(), z.unknown()).optional(),
  tennoProfile: StrictImportTennoProfileSchema.optional(),
  sessionTools: StrictImportSessionToolsSchema.optional(),
  economy: StrictImportEconomySchema.optional(),
  weapons: StrictImportWeaponsSchema.optional(),
});

export interface ParsedUnifiedBackup {
  schemaVersion: number;
  preferences: PreferencesData;
  checklists: ChecklistDataState;
  tennoProfile: TennoProfileData;
  sessionTools: SessionToolsData;
  economy: EconomyData;
  weapons: WeaponsData;
  includedSections: {
    preferences: boolean;
    checklists: boolean;
    tennoProfile: boolean;
    sessionTools: boolean;
    economy: boolean;
    weapons: boolean;
  };
}

export function serializeUnifiedBackup(input: {
  preferences: PreferencesData;
  checklists: ChecklistDataState;
  tennoProfile: TennoProfileData;
  sessionTools: SessionToolsData;
  economy: EconomyData;
  weapons: WeaponsData;
}): string {
  const payload: UnifiedBackupPayload = {
    schemaVersion: UNIFIED_BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    preferences: input.preferences,
    checklists: input.checklists,
    tennoProfile: input.tennoProfile,
    sessionTools: input.sessionTools,
    economy: input.economy,
    weapons: input.weapons,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Parses and validates either a full v3 unified backup OR legacy v1/v2
 * preferences-only / checklist-only backups safely with Zod.
 */
export function parseUnifiedBackupJson(
  json: string,
  now: Date | number = Date.now(),
): { ok: true; data: ParsedUnifiedBackup } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid JSON",
    };
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Expected a JSON object" };
  }

  const obj = raw as Record<string, unknown>;

  const hasEnvelopeKeys =
    "preferences" in obj ||
    "checklists" in obj ||
    "checklist" in obj ||
    "tennoProfile" in obj ||
    "sessionTools" in obj ||
    "economy" in obj ||
    "weapons" in obj;

  // Reject arbitrary objects that look neither like an envelope nor a legacy preferences object
  const looksLikeLegacyDirectPreferences =
    "theme" in obj ||
    "sectionOrder" in obj ||
    "fissureFilters" in obj ||
    "favorites" in obj;

  if (!hasEnvelopeKeys && !looksLikeLegacyDirectPreferences) {
    return {
      ok: false,
      error: "Unrecognized backup format",
    };
  }

  const envelopeCheck = UnifiedBackupEnvelopeSchema.safeParse(raw);
  if (!envelopeCheck.success) {
    const issue = envelopeCheck.error.issues.at(0);
    return {
      ok: false,
      error: issue
        ? `${issue.path.join(".") || "root"}: ${issue.message}`
        : "Invalid backup structure",
    };
  }

  const envelope = envelopeCheck.data;
  const schemaVersion = envelope.schemaVersion ?? 1;

  const hasPrefs =
    Boolean(envelope.preferences) || looksLikeLegacyDirectPreferences;
  const rawChecklists = envelope.checklists ?? envelope.checklist;
  const hasChecklists = Boolean(rawChecklists);
  const hasProfile = Boolean(envelope.tennoProfile);
  const hasSessionTools = Boolean(envelope.sessionTools);
  const hasEconomy = Boolean(envelope.economy);
  const hasWeapons = Boolean(envelope.weapons);

  const preferences = migratePreferences(
    envelope.preferences ?? (looksLikeLegacyDirectPreferences ? obj : {}),
    schemaVersion,
  );
  const checklists = hasChecklists
    ? migrateChecklistState(rawChecklists, schemaVersion, now)
    : migrateChecklistState({}, schemaVersion, now);
  const tennoProfile = hasProfile
    ? normalizeTennoProfile(envelope.tennoProfile)
    : createDefaultTennoProfile();
  const sessionTools = hasSessionTools
    ? normalizeSessionTools(envelope.sessionTools)
    : createDefaultSessionTools();
  const economy = hasEconomy
    ? normalizeEconomyState(envelope.economy, now)
    : createDefaultEconomyState(now);
  const weapons = hasWeapons
    ? normalizeWeaponsState(envelope.weapons)
    : createDefaultWeaponsState();

  return {
    ok: true,
    data: {
      schemaVersion,
      preferences,
      checklists,
      tennoProfile,
      sessionTools,
      economy,
      weapons,
      includedSections: {
        preferences: hasPrefs,
        checklists: hasChecklists,
        tennoProfile: hasProfile,
        sessionTools: hasSessionTools,
        economy: hasEconomy,
        weapons: hasWeapons,
      },
    },
  };
}

export function exportUnifiedBackupJson(): string {
  const prefs = usePreferencesStore.getState();
  const checklist = useWeeklyActivitiesStore.getState();
  const profile = useTennoProfileStore.getState();
  const tools = useSessionToolsStore.getState();
  const economy = useEconomyStore.getState();
  const weapons = useWeaponsStore.getState();

  return serializeUnifiedBackup({
    preferences: {
      theme: prefs.theme,
      themePreset: prefs.themePreset,
      language: prefs.language,
      density: prefs.density,
      gameplayMode: prefs.gameplayMode,
      activeView: prefs.activeView,
      layoutProfile: prefs.layoutProfile,
      pollIntervalMs: prefs.pollIntervalMs,
      sectionOrder: prefs.sectionOrder,
      hiddenSections: prefs.hiddenSections,
      collapsedSections: prefs.collapsedSections,
      pinnedSections: prefs.pinnedSections,
      fissureFilters: prefs.fissureFilters,
      invasionFilters: prefs.invasionFilters,
      favorites: prefs.favorites,
      notificationsEnabled: prefs.notificationsEnabled,
      soundMuted: prefs.soundMuted,
      alertRules: prefs.alertRules,
    },
    checklists: {
      dayKey: checklist.dayKey,
      weekKey: checklist.weekKey,
      dailyProgress: checklist.dailyProgress,
      weeklyProgress: checklist.weeklyProgress,
      hiddenIds: checklist.hiddenIds,
      customItems: checklist.customItems,
      order: checklist.order,
    },
    tennoProfile: {
      masteryRank: profile.masteryRank,
      wishlist: profile.wishlist,
      subsumedWarframes: profile.subsumedWarframes,
    },
    sessionTools: {
      foundryItems: tools.foundryItems,
      adversary: tools.adversary,
    },
    economy: {
      nightwaveWeekKey: economy.nightwaveWeekKey,
      completedNightwaveIds: economy.completedNightwaveIds,
      sessionPlatinum: economy.sessionPlatinum,
      tradeListings: economy.tradeListings,
    },
    weapons: {
      progress: weapons.progress,
    },
  });
}

export function importUnifiedBackupJson(
  json: string,
  now: Date | number = Date.now(),
): { ok: true; data: ParsedUnifiedBackup } | { ok: false; error: string } {
  const result = parseUnifiedBackupJson(json, now);
  if (!result.ok) return result;

  const { data } = result;
  if (data.includedSections.preferences) {
    usePreferencesStore.setState(data.preferences);
  }
  if (data.includedSections.checklists) {
    useWeeklyActivitiesStore.setState(data.checklists);
  }
  if (data.includedSections.tennoProfile) {
    useTennoProfileStore.getState().replaceTennoProfile(data.tennoProfile);
  }
  if (data.includedSections.sessionTools) {
    useSessionToolsStore.getState().replaceSessionTools(data.sessionTools);
  }
  if (data.includedSections.economy) {
    useEconomyStore.getState().replaceEconomyState(data.economy);
  }
  if (data.includedSections.weapons) {
    useWeaponsStore.getState().replaceWeaponsState(data.weapons);
  }

  return result;
}
