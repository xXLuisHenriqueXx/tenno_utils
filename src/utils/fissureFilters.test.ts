import { describe, expect, it } from "vitest";
import { evaluateWorldAlertRules } from "@/hooks/useWatchlistNotifications";
import { parseWorldState } from "@/lib/api/schemas";
import type { Fissure } from "@/lib/api/schemas";
import { filterAndSortFissures } from "./fissureFilters";
import type { FissureFilterCriteria } from "./fissureFilters";

const BASE_CRITERIA: FissureFilterCriteria = {
  difficulty: "all",
  includeStorms: false,
  tiers: [],
  missionTypes: [],
  fastFarmOnly: false,
  omniaOnly: false,
};

const SAMPLE_FISSURES: Fissure[] = [
  {
    id: "f-lith-cap",
    node: "Hepit (Void)",
    missionType: "Capture",
    missionTypeKey: "Capture",
    tier: "Lith",
    tierNum: 1,
    isHard: false,
    isStorm: false,
    expired: false,
  },
  {
    id: "f-sp-cascade-omnia",
    node: "Tuvul Commons (Zariman)",
    missionType: "Void Cascade",
    missionTypeKey: "Void Cascade",
    tier: "Omnia",
    tierNum: 6,
    isHard: true,
    isStorm: false,
    expired: false,
  },
  {
    id: "f-sp-exterm",
    node: "Oxomoco (Void)",
    missionType: "Exterminate",
    missionTypeKey: "Exterminate",
    tier: "Axi",
    tierNum: 4,
    isHard: true,
    isStorm: false,
    expired: false,
  },
  {
    id: "f-storm-neo",
    node: "Bifrost Echo (Venus Proxima)",
    missionType: "Exterminate",
    missionTypeKey: "Exterminate",
    tier: "Neo",
    tierNum: 3,
    isHard: false,
    isStorm: true,
    expired: false,
  },
  {
    id: "f-expired",
    node: "Capture (Earth)",
    missionType: "Capture",
    missionTypeKey: "Capture",
    tier: "Lith",
    tierNum: 1,
    isHard: false,
    isStorm: false,
    expired: true,
  },
];

describe("filterAndSortFissures", () => {
  it("filters out expired fissures and excludes Void Storms by default", () => {
    const result = filterAndSortFissures(SAMPLE_FISSURES, BASE_CRITERIA);
    expect(result.map((f) => f.id)).toEqual([
      "f-lith-cap",
      "f-sp-exterm",
      "f-sp-cascade-omnia",
    ]);
  });

  it("filters by difficulty (normal vs steelPath) and optional Void Storm toggle", () => {
    const normalOnly = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      difficulty: "normal",
    });
    expect(normalOnly.map((f) => f.id)).toEqual(["f-lith-cap"]);

    const steelPathOnly = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      difficulty: "steelPath",
    });
    expect(steelPathOnly.map((f) => f.id)).toEqual([
      "f-sp-exterm",
      "f-sp-cascade-omnia",
    ]);

    const withStorms = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      includeStorms: true,
    });
    expect(withStorms.map((f) => f.id)).toContain("f-storm-neo");
  });

  it("supports dedicated Omnia toggle, Fast Farm preset, and mission type filters", () => {
    const omniaOnly = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      omniaOnly: true,
    });
    expect(omniaOnly.map((f) => f.id)).toEqual(["f-sp-cascade-omnia"]);

    const fastFarm = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      fastFarmOnly: true,
    });
    expect(fastFarm.map((f) => f.id)).toEqual(["f-lith-cap", "f-sp-exterm"]);

    const cascadeOnly = filterAndSortFissures(SAMPLE_FISSURES, {
      ...BASE_CRITERIA,
      missionTypes: ["Void Cascade"],
    });
    expect(cascadeOnly.map((f) => f.id)).toEqual(["f-sp-cascade-omnia"]);
  });
});

describe("evaluateWorldAlertRules", () => {
  it("fires Cetus Night alert within lead-time window and matching Fissure alert", () => {
    const now = new Date("2026-12-14T20:00:00.000Z").getTime();
    const ws = parseWorldState({
      cetusCycle: {
        state: "day",
        isDay: true,
        expiry: new Date(now + 4 * 60_000).toISOString(),
      },
      fissures: SAMPLE_FISSURES,
    });

    const events = evaluateWorldAlertRules(
      ws,
      {
        cetusNightLeadMinutes: 5,
        fissureAlert: {
          enabled: true,
          difficulty: "steelPath",
          omniaOnly: true,
          missionTypes: ["Void Cascade"],
          tiers: [],
        },
      },
      now,
      "pt",
    );

    expect(events).toHaveLength(2);
    expect(events[0]?.id).toContain("cetus-night:");
    expect(events[1]?.id).toBe("fissure-rule:f-sp-cascade-omnia");

    // Does not fire Cetus Night warning when remaining > lead time
    const farEvents = evaluateWorldAlertRules(
      ws,
      {
        cetusNightLeadMinutes: 2,
        fissureAlert: {
          enabled: false,
          difficulty: "all",
          omniaOnly: false,
          missionTypes: [],
          tiers: [],
        },
      },
      now,
      "en",
    );
    expect(farEvents).toHaveLength(0);
  });
});
