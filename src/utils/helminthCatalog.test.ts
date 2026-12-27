import { describe, expect, it } from "vitest";
import { filterHelminthWarframes } from "./helminthCatalog";

describe("filterHelminthWarframes (WFCD Warframes.json)", () => {
  it("keeps only base subsumable Warframes and excludes Primes, Umbra, Necramechs, Archwings, and Stalker", () => {
    const mockWfcdPayload = [
      {
        uniqueName: "/Lotus/Powersuits/Rhino/Rhino",
        name: "Rhino",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
        description: "Heavy armored Warframe.",
      },
      {
        uniqueName: "/Lotus/Powersuits/Rhino/RhinoPrime",
        name: "Rhino Prime",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: true,
      },
      {
        uniqueName: "/Lotus/Powersuits/Excalibur/Excalibur",
        name: "Excalibur",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/Excalibur/ExcaliburUmbra",
        name: "Excalibur Umbra",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/EntratiMech/Nechromech",
        name: "Voidrig",
        category: "Warframes",
        productCategory: "MechSuits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/EntratiMech/Bonewidow",
        name: "Bonewidow",
        category: "Warframes",
        productCategory: "MechSuits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/Archwing/StandardJetPack",
        name: "Odonata",
        category: "Archwing",
        productCategory: "SpaceSuits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/Stalker/StalkerSuit",
        name: "Stalker",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
      },
      {
        uniqueName: "/Lotus/Powersuits/NewFrame/Oraxia",
        name: "Oraxia",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
        description: "Future base Warframe from WFCD catalog.",
      },
      // Duplicate entry should be deduplicated
      {
        uniqueName: "/Lotus/Powersuits/Rhino/RhinoDup",
        name: "Rhino",
        category: "Warframes",
        productCategory: "Suits",
        isPrime: false,
      },
    ];

    const result = filterHelminthWarframes(mockWfcdPayload);

    // Alphabetically sorted, deduplicated, strictly base subsumable Warframes
    expect(result.map((wf) => wf.name)).toEqual([
      "Excalibur",
      "Oraxia",
      "Rhino",
    ]);
    expect(result.find((wf) => wf.id === "rhino")?.ability).toBe("Roar");
    expect(result.find((wf) => wf.id === "oraxia")?.description).toContain(
      "Future base Warframe",
    );
  });

  it("falls back safely to the built-in Helminth catalog on invalid or empty input", () => {
    const fallback = filterHelminthWarframes(null);
    expect(fallback.length).toBeGreaterThanOrEqual(55);
    expect(fallback.some((wf) => wf.id === "rhino")).toBe(true);
  });
});
