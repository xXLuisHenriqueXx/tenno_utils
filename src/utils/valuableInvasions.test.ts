import { describe, expect, it } from "vitest";
import { parseWorldState } from "@/lib/api/schemas";
import {
  getValuableRewardMatches,
  isValuableInvasion,
  partitionInvasions,
} from "./valuableInvasions";

describe("valuableInvasions detection", () => {
  it("detects Orokin Catalyst, Reactor, Forma, Exilus, and Wraith/Vandal in EN and PT", () => {
    const ws = parseWorldState({
      invasions: [
        {
          id: "inv-catalyst",
          completed: false,
          attacker: {
            faction: "Corpus",
            reward: {
              countedItems: [{ count: 1, type: "Orokin Catalyst Blueprint" }],
            },
          },
          defender: {
            faction: "Grineer",
            reward: {
              countedItems: [{ count: 1, type: "Reator Orokin (Diagrama)" }],
            },
          },
        },
        {
          id: "inv-forma",
          completed: false,
          attacker: {
            faction: "Grineer",
            reward: { countedItems: [{ count: 1, type: "Forma Blueprint" }] },
          },
        },
        {
          id: "inv-exilus",
          completed: false,
          defender: {
            faction: "Corpus",
            reward: { items: ["Exilus Warframe Adapter"] },
          },
        },
        {
          id: "inv-wraith",
          completed: false,
          attacker: {
            faction: "Grineer",
            reward: {
              countedItems: [{ count: 1, type: "Ignis Wraith Receiver" }],
            },
          },
        },
        {
          id: "inv-common",
          completed: false,
          attacker: {
            faction: "Corpus",
            reward: { countedItems: [{ count: 3, type: "Fieldron" }] },
          },
          defender: {
            faction: "Grineer",
            reward: { countedItems: [{ count: 3, type: "Detonite Injector" }] },
          },
        },
        {
          id: "inv-mutagen",
          completed: false,
          defender: {
            faction: "Corpus",
            reward: { countedItems: [{ count: 2, type: "Mutagen Mass" }] },
          },
        },
      ],
    });

    const { valuable, common } = partitionInvasions(ws.invasions);

    expect(valuable.map((v) => v.invasion.id)).toEqual([
      "inv-catalyst",
      "inv-forma",
      "inv-exilus",
      "inv-wraith",
    ]);
    expect(common.map((c) => c.id)).toEqual(["inv-common", "inv-mutagen"]);

    const catalystMatches = getValuableRewardMatches(ws.invasions[0]);
    expect(catalystMatches.map((m) => m.id)).toEqual(["catalyst", "reactor"]);
    expect(isValuableInvasion(ws.invasions[4])).toBe(false);
  });
});
