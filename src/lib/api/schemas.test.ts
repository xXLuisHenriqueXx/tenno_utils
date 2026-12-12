import { describe, expect, it } from "vitest";
import {
  normalizeArbitration,
  normalizeArchimedeaType,
  normalizeVoidTrader,
  parseWorldState,
} from "./schemas";

describe("WarframeStat schema normalizers", () => {
  it("normalizes Archimedea raw type codes", () => {
    expect(normalizeArchimedeaType("C T_ L A B")).toBe("Deep Archimedea");
    expect(normalizeArchimedeaType("C T_ H E X")).toBe("Temporal Archimedea");
    expect(normalizeArchimedeaType("Custom Mode")).toBe("Custom Mode");
    expect(normalizeArchimedeaType(undefined)).toBe("Archimedea");
  });

  it("filters out invalid or expired sentinel Arbitration payloads", () => {
    const now = new Date("2026-12-06T20:00:00.000Z").getTime();

    expect(
      normalizeArbitration(
        {
          node: "SolNode000",
          expiry: "+275760-09-13T00:00:00.000Z",
          expired: true,
          type: "Unknown",
          enemy: "Tenno",
        },
        now,
      ),
    ).toBeNull();

    const valid = normalizeArbitration(
      {
        node: "Hydron (Sedna)",
        expiry: "2026-12-06T21:00:00.000Z",
        expired: false,
        type: "Defense",
        enemy: "Grineer",
      },
      now,
    );
    expect(valid?.node).toBe("Hydron (Sedna)");
  });

  it("derives VoidTrader active state from activation/expiry window", () => {
    const now = new Date("2026-12-06T20:00:00.000Z").getTime();

    const away = normalizeVoidTrader(
      {
        activation: "2026-12-11T14:00:00.000Z",
        expiry: "2026-12-13T14:00:00.000Z",
        character: "Baro Ki'Teer",
        location: "Larunda Relay (Mercury)",
        inventory: [],
      },
      now,
    );
    expect(away?.isActive).toBe(false);

    const active = normalizeVoidTrader(
      {
        activation: "2026-12-05T14:00:00.000Z",
        expiry: "2026-12-07T14:00:00.000Z",
        character: "Baro Ki'Teer",
        location: "Strata Relay (Earth)",
        inventory: [{ item: "Primed Continuity", ducats: 350, credits: 100000 }],
      },
      now,
    );
    expect(active?.isActive).toBe(true);
  });

  it("parses full worldstate safely even with partial/missing fields", () => {
    const parsed = parseWorldState({
      alerts: [],
      archimedeas: [
        {
          id: "a1",
          type: "C T_ L A B",
          missions: [],
          personalModifiers: [],
        },
      ],
      steelPath: {
        currentReward: { name: "3x Forma", cost: 75 },
        rotation: [{ name: "Umbra Forma Blueprint", cost: 150 }],
      },
      constructionProgress: {
        fomorianProgress: "48.59",
        razorbackProgress: "103.03",
      },
    });

    expect(parsed.archimedeas[0]?.type).toBe("Deep Archimedea");
    expect(parsed.steelPath?.currentReward?.name).toBe("3x Forma");
    expect(parsed.steelPath?.rotation).toHaveLength(1);
    expect(parsed.constructionProgress?.fomorianProgress).toBeCloseTo(48.59);
    expect(parsed.fissures).toEqual([]);
    expect(parsed.arbitration).toBeNull();
  });

  it("throws when payload is not an object", () => {
    expect(() => parseWorldState(null)).toThrow();
    expect(() => parseWorldState("invalid")).toThrow();
  });
});
