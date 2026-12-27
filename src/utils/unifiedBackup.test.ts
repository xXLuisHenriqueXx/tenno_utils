import { beforeEach, describe, expect, it } from "vitest";
import {
  createDefaultEconomyState,
  useEconomyStore,
} from "@/stores/economy.store";
import { usePreferencesStore } from "@/stores/preferences.store";
import {
  createDefaultSessionTools,
  useSessionToolsStore,
} from "@/stores/sessionTools.store";
import {
  createDefaultTennoProfile,
  useTennoProfileStore,
} from "@/stores/tennoProfile.store";
import {
  createDefaultChecklistState,
  useWeeklyActivitiesStore,
} from "@/stores/weeklyActivities.store";
import {
  createDefaultWeaponsState,
  useWeaponsStore,
} from "@/stores/weapons.store";
import {
  UNIFIED_BACKUP_SCHEMA_VERSION,
  exportUnifiedBackupJson,
  importUnifiedBackupJson,
  parseUnifiedBackupJson,
} from "./unifiedBackup";

describe("unifiedBackup export and retrocompatible import", () => {
  const monday = new Date("2026-12-21T12:00:00.000Z");

  beforeEach(() => {
    usePreferencesStore.getState().resetPreferences();
    useWeeklyActivitiesStore.setState(createDefaultChecklistState(monday));
    useTennoProfileStore.setState(createDefaultTennoProfile());
    useSessionToolsStore.setState(createDefaultSessionTools());
    useEconomyStore.setState(createDefaultEconomyState(monday));
    useWeaponsStore.setState(createDefaultWeaponsState());
  });

  it("exports and re-imports all stores in a unified v3 JSON backup", () => {
    usePreferencesStore.getState().setLayoutProfile("relicFarm");
    usePreferencesStore.getState().setThemePreset("corpus");
    useTennoProfileStore.getState().setMasteryRank(32);
    useTennoProfileStore.getState().toggleSubsumedWarframe("rhino");
    useTennoProfileStore.getState().addWishlistGoal({
      title: "Protea Prime",
      sourceNote: "Axi P7",
      subItems: [{ label: "Systems", kind: "checkbox" }],
    });
    useSessionToolsStore.getState().startFoundryPreset("forma", "Forma", monday.getTime());
    useSessionToolsStore.getState().setAdversaryType("coda");
    useSessionToolsStore.getState().setDisinfectionPercent(65);
    useEconomyStore.getState().adjustSessionPlatinum(120);
    useEconomyStore.getState().addTradeListing({
      itemName: "Protea Prime Set",
      type: "sell",
      targetPlatinum: 85,
    });
    useWeeklyActivitiesStore.getState().incrementActivity("netracells", monday);
    useWeaponsStore
      .getState()
      .toggleWeaponPart("secondary:epitaph", "barrel", [
        "blueprint",
        "barrel",
        "receiver",
      ]);

    const exported = exportUnifiedBackupJson();

    // Reset all stores to clean defaults before importing
    usePreferencesStore.getState().resetPreferences();
    useWeeklyActivitiesStore.setState(createDefaultChecklistState(monday));
    useTennoProfileStore.setState(createDefaultTennoProfile());
    useSessionToolsStore.setState(createDefaultSessionTools());
    useEconomyStore.setState(createDefaultEconomyState(monday));
    useWeaponsStore.setState(createDefaultWeaponsState());

    const imported = importUnifiedBackupJson(exported, monday);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data.schemaVersion).toBe(UNIFIED_BACKUP_SCHEMA_VERSION);
    }

    expect(usePreferencesStore.getState().layoutProfile).toBe("relicFarm");
    expect(usePreferencesStore.getState().themePreset).toBe("corpus");
    expect(useTennoProfileStore.getState().masteryRank).toBe(32);
    expect(useTennoProfileStore.getState().subsumedWarframes).toEqual(["rhino"]);
    expect(useTennoProfileStore.getState().wishlist[0]?.title).toBe("Protea Prime");
    expect(useSessionToolsStore.getState().foundryItems).toHaveLength(1);
    expect(useSessionToolsStore.getState().adversary.disinfectionPercent).toBe(65);
    expect(useEconomyStore.getState().sessionPlatinum).toBe(120);
    expect(useEconomyStore.getState().tradeListings).toHaveLength(1);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(1);
    expect(
      useWeaponsStore.getState().progress["secondary:epitaph"]?.ownedParts,
    ).toEqual(["barrel"]);
  });

  it("imports legacy v1 preferences-only backups safely without clobbering newer stores", () => {
    useTennoProfileStore.getState().setMasteryRank(28);

    const legacyV1 = JSON.stringify({
      schemaVersion: 1,
      exportedAt: "2026-01-01T00:00:00.000Z",
      preferences: {
        theme: "dark",
        language: "pt",
        density: "compact",
        fissureFilters: { tab: "steelPath", tiers: ["Axi"] },
        favorites: ["Orokin Catalyst"],
      },
    });

    const result = importUnifiedBackupJson(legacyV1, monday);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.includedSections.preferences).toBe(true);
      expect(result.data.includedSections.tennoProfile).toBe(false);
    }

    expect(usePreferencesStore.getState().density).toBe("compact");
    expect(usePreferencesStore.getState().fissureFilters.difficulty).toBe("steelPath");
    expect(usePreferencesStore.getState().favorites).toEqual(["Orokin Catalyst"]);
    // Existing Tenno profile MR untouched because legacy v1 had no tennoProfile section
    expect(useTennoProfileStore.getState().masteryRank).toBe(28);
  });

  it("rejects malformed JSON or unrecognized backup schemas", () => {
    expect(parseUnifiedBackupJson("{ broken").ok).toBe(false);
    expect(parseUnifiedBackupJson("[]").ok).toBe(false);
    expect(parseUnifiedBackupJson(JSON.stringify({ foo: "bar" })).ok).toBe(false);
    expect(
      parseUnifiedBackupJson(
        JSON.stringify({
          schemaVersion: 3,
          tennoProfile: { masteryRank: "not-a-number" },
        }),
      ).ok,
    ).toBe(false);
  });
});
