import { describe, expect, it } from "vitest";
import { extractWeaponParts, filterCommonWeapons } from "./weaponsCatalog";

describe("filterCommonWeapons & extractWeaponParts", () => {
  it("keeps only common base Primary, Secondary, and Melee weapons and excludes special variants and modular components", () => {
    const rawWeapons = [
      {
        uniqueName: "/Lotus/Weapons/Tenno/Rifle/Acceltra",
        name: "Acceltra",
        category: "Primary",
        type: "Rifle",
        masterable: true,
        isPrime: false,
        components: [
          {
            uniqueName: "/Lotus/Types/Recipes/Weapons/AcceltraBlueprint",
            name: "Blueprint",
            itemCount: 1,
            drops: [{ location: "Uranus/Ur (Disruption)" }],
          },
          {
            uniqueName: "/Lotus/Types/Items/MiscItems/AlloyPlate",
            name: "Alloy Plate",
            itemCount: 2500,
            type: "Resource",
          },
          {
            uniqueName: "/Lotus/Types/Items/MiscItems/OrokinCell",
            name: "Orokin Cell",
            itemCount: 4,
            type: "Resource",
          },
        ],
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/Rifle/AcceltraPrime",
        name: "Acceltra Prime",
        category: "Primary",
        isPrime: true,
      },
      {
        uniqueName: "/Lotus/Weapons/Grineer/KuvaBramma",
        name: "Kuva Bramma",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Corpus/TenetArcaPlasmor",
        name: "Tenet Arca Plasmor",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Infested/CodaHema",
        name: "Coda Hema",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Grineer/IgnisWraith",
        name: "Ignis Wraith",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Corpus/GlaxionVandal",
        name: "Glaxion Vandal",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/PrismaGorgon",
        name: "Prisma Gorgon",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/DexSybaris",
        name: "Dex Sybaris",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Corpus/MaraDetron",
        name: "Mara Detron",
        category: "Secondary",
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/MK1Braton",
        name: "MK1-Braton",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Grineer/CarminePenta",
        name: "Carmine Penta",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/VaykorHek",
        name: "Vaykor Hek",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/TelosBoltace",
        name: "Telos Boltace",
        category: "Melee",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/SynoidGammacor",
        name: "Synoid Gammacor",
        category: "Secondary",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/SecuraLecta",
        name: "Secura Lecta",
        category: "Melee",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/RaktaCernos",
        name: "Rakta Cernos",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Syndicate/SanctiTigris",
        name: "Sancti Tigris",
        category: "Primary",
      },
      {
        uniqueName: "/Lotus/Weapons/Ostron/Melee/ModularBlade01",
        name: "Balla",
        category: "Melee",
        type: "Zaw Component",
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/Melee/Lesion",
        name: "Lesion",
        category: "Melee",
        type: "Polearm",
        masterable: true,
        components: [
          {
            uniqueName: "/Lotus/Types/Recipes/Weapons/LesionBlueprint",
            name: "Blueprint",
            itemCount: 1,
          },
          {
            uniqueName: "/Lotus/Weapons/Tenno/Melee/Tipedo",
            name: "Tipedo",
            itemCount: 1,
            type: "Melee",
          },
          {
            uniqueName: "/Lotus/Types/Items/MiscItems/Forma",
            name: "Forma",
            itemCount: 1,
          },
        ],
      },
      {
        uniqueName: "/Lotus/Weapons/Tenno/Pistol/Epitaph",
        name: "Epitaph",
        category: "Secondary",
        type: "Pistol",
        components: [
          { name: "Blueprint", itemCount: 1 },
          {
            uniqueName: "/Lotus/Types/Recipes/Weapons/WeaponParts/EpitaphBarrel",
            name: "Barrel",
            itemCount: 1,
            drops: [{ location: "Earth Proxima" }],
          },
          {
            uniqueName: "/Lotus/Types/Recipes/Weapons/WeaponParts/EpitaphReceiver",
            name: "Receiver",
            itemCount: 1,
          },
          { name: "Ferrite", itemCount: 1500, type: "Resource" },
          { name: "Nitain Extract", itemCount: 2, type: "Resource" },
          { name: "Argon Crystal", itemCount: 2, type: "Resource" },
        ],
      },
    ];

    const filtered = filterCommonWeapons(rawWeapons);

    expect(filtered.map((w) => w.name)).toEqual([
      "Acceltra",
      "Epitaph",
      "Lesion",
    ]);

    const epitaph = filtered.find((w) => w.name === "Epitaph")!;
    expect(epitaph.parts.map((p) => p.name)).toEqual([
      "Blueprint",
      "Barrel",
      "Receiver",
    ]);
    expect(epitaph.parts.find((p) => p.id === "barrel")?.dropHint).toBe(
      "Earth Proxima",
    );

    const lesion = filtered.find((w) => w.name === "Lesion")!;
    expect(lesion.parts.map((p) => p.name)).toEqual(["Blueprint", "Tipedo"]);
  });

  it("falls back to a uniform Blueprint / Weapon item when a weapon only requires generic resources", () => {
    const parts = extractWeaponParts(
      [
        { name: "Ferrite", itemCount: 1000, type: "Resource" },
        { name: "Nano Spores", itemCount: 2000, type: "Resource" },
        { name: "Credits", itemCount: 15000 },
      ],
      "Market",
    );

    expect(parts).toEqual([
      {
        id: "blueprint",
        name: "Blueprint / Weapon",
        count: 1,
        dropHint: "Market",
      },
    ]);
  });
});
