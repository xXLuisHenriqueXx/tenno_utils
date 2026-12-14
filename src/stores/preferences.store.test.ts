import { describe, expect, it } from "vitest";
import { findWatchlistMatches } from "@/hooks/useWatchlistNotifications";
import { parseWorldState } from "@/lib/api/schemas";
import {
  SECTION_IDS,
  createDefaultPreferences,
  migratePreferences,
  parseImportedPreferences,
  serializePreferences,
} from "./preferences.store";

describe("preferences schema migration and export/import", () => {
  it("falls back to defaults on corrupted or empty storage", () => {
    const migrated = migratePreferences(null, 0);
    expect(migrated.theme).toBe("dark");
    expect(migrated.sectionOrder).toEqual([...SECTION_IDS]);
  });

  it("preserves valid fields and appends missing new sections during migration", () => {
    const legacy = {
      theme: "light",
      language: "pt",
      density: "compact",
      pollIntervalMs: 120_000,
      sectionOrder: ["fissures", "cycles", "fissures"],
      favorites: [" Forma ", "forma", "Orokin Catalyst"],
    };

    const migrated = migratePreferences(legacy, 0);

    expect(migrated.theme).toBe("light");
    expect(migrated.language).toBe("pt");
    expect(migrated.density).toBe("compact");
    expect(migrated.pollIntervalMs).toBe(120_000);
    expect(migrated.sectionOrder.slice(0, 2)).toEqual(["fissures", "cycles"]);
    expect(migrated.sectionOrder).toHaveLength(SECTION_IDS.length);
    expect(migrated.favorites).toEqual(["Forma", "Orokin Catalyst"]);
  });

  it("roundtrips JSON export and import safely", () => {
    const original = {
      ...createDefaultPreferences("pt"),
      theme: "light" as const,
      density: "compact" as const,
      favorites: ["Orokin Catalyst", "Primed Flow"],
    };

    const serialized = serializePreferences(original);
    const imported = parseImportedPreferences(serialized);

    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data.theme).toBe("light");
      expect(imported.data.density).toBe("compact");
      expect(imported.data.favorites).toEqual(["Orokin Catalyst", "Primed Flow"]);
    }
  });

  it("migrates v1 fissureFilters (tab) and applies v2 defaults (themePreset, gameplayMode, pinnedSections)", () => {
    const v1 = {
      theme: "dark",
      fissureFilters: {
        tab: "steelPath",
        tiers: ["Axi"],
      },
    };

    const migrated = migratePreferences(v1, 1);

    expect(migrated.fissureFilters.difficulty).toBe("steelPath");
    expect(migrated.fissureFilters.includeStorms).toBe(false);
    expect(migrated.fissureFilters.tiers).toEqual(["Axi"]);
    expect(migrated.fissureFilters.omniaOnly).toBe(false);
    expect(migrated.themePreset).toBe("vitruvian");
    expect(migrated.gameplayMode).toBe(false);
    expect(migrated.pinnedSections.length).toBeGreaterThan(0);
  });

  it("rejects malformed JSON on import", () => {
    const badJson = parseImportedPreferences("{ broken json");
    expect(badJson.ok).toBe(false);

    const arrayJson = parseImportedPreferences("[1, 2, 3]");
    expect(arrayJson.ok).toBe(false);
  });
});

describe("findWatchlistMatches", () => {
  it("detects matches in active invasions, Baro, and Steel Path", () => {
    const ws = parseWorldState({
      voidTrader: {
        active: true,
        inventory: [{ uniqueName: "p1", item: "Primed Continuity", ducats: 350 }],
      },
      invasions: [
        {
          id: "inv1",
          completed: false,
          attacker: {
            faction: "Corpus",
            reward: {
              countedItems: [{ count: 1, type: "Orokin Catalyst Blueprint" }],
            },
          },
        },
        {
          id: "inv2",
          completed: true,
          attacker: {
            faction: "Grineer",
            reward: {
              countedItems: [{ count: 1, type: "Orokin Catalyst Blueprint" }],
            },
          },
        },
      ],
      steelPath: {
        currentReward: { name: "3x Forma", cost: 75 },
      },
    });

    const matches = findWatchlistMatches(ws, ["Primed", "Catalyst", "Forma"]);
    expect(matches.map((m) => m.source).sort()).toEqual([
      "baro",
      "invasion",
      "steelPath",
    ]);
  });
});
