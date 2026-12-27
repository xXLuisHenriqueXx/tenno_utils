import { z } from "zod";
import { toStableSlug } from "./helminthCatalog";

export type WeaponCategory = "Primary" | "Secondary" | "Melee";

export interface WeaponPartEntry {
  id: string;
  name: string;
  count: number;
  dropHint?: string;
}

export interface WeaponCatalogEntry {
  id: string; // Stable slug or uniqueName-derived key
  uniqueName?: string;
  name: string;
  category: WeaponCategory;
  weaponType?: string;
  parts: WeaponPartEntry[];
}

const WfcdDropSchema = z.looseObject({
  location: z.string().optional(),
  chance: z.number().optional(),
  rarity: z.string().optional(),
});

const WfcdComponentSchema = z.looseObject({
  uniqueName: z.string().optional(),
  name: z.string().optional(),
  itemCount: z.number().optional(),
  type: z.string().optional(),
  drops: z.array(WfcdDropSchema).optional(),
});

const WfcdWeaponRawSchema = z.looseObject({
  uniqueName: z.string().optional(),
  name: z.string().optional(),
  category: z.string().optional(),
  type: z.string().optional(),
  masterable: z.boolean().optional(),
  isPrime: z.boolean().optional(),
  excludeFromCodex: z.boolean().optional(),
  components: z.array(WfcdComponentSchema).optional(),
  drops: z.array(WfcdDropSchema).optional(),
});

type WfcdComponentRaw = z.infer<typeof WfcdComponentSchema>;

const SPECIAL_VARIANT_RE =
  /(^mk1[-\s]|\b(prime|kuva|tenet|coda|wraith|vandal|prisma|dex|mara|carmine|vaykor|telos|synoid|secura|rakta|sancti)\b)/i;

const EXCLUDED_WEAPON_PATH_RE =
  /(pvpvariant|operatoramplifiers|modularprimary|modularsecondary|modularmelee|ostron\/melee|solarisunited\/secondary|sentinelweapons|archwing|necramech|exalted)/i;

const EXCLUDED_WEAPON_TYPE_RE =
  /\b(zaw component|kitgun component|amp|arch-gun|arch-melee|sentinel|companion|k-drive|modular)\b/i;

/**
 * Common generic crafting resources that should NOT appear as farmable weapon parts.
 */
const GENERIC_RESOURCE_NAMES = new Set(
  [
    "alloy plate",
    "argon crystal",
    "atmo systems",
    "auron",
    "auroxium alloy",
    "axidite",
    "aya",
    "bapholite",
    "breath of the eidolon",
    "calda toroid",
    "cetus wisp",
    "charc electroplax",
    "circuits",
    "condroc wing",
    "connla sprout",
    "control module",
    "coprite alloy",
    "coprun",
    "credits",
    "cryotic",
    "detonite ampule",
    "detonite injector",
    "dracroot",
    "ducats",
    "eevani",
    "efervon sample",
    "embolos",
    "entrati lanthorn",
    "experimental arc-relay",
    "ferrite",
    "ferros",
    "fersteel alloy",
    "fieldron",
    "fieldron sample",
    "forma",
    "gallium",
    "ganglion",
    "goopolla spleen",
    "gorgaricus spore",
    "grokdrul",
    "gyromag systems",
    "heciphron",
    "hesperon",
    "hexenon",
    "iradite",
    "kavat genetic code",
    "kovnik",
    "kuaka spinal claw",
    "kuva",
    "lamentus",
    "lua thrax plasm",
    "lucent teroglobe",
    "maprico",
    "maw fang",
    "mawfish bones",
    "morphics",
    "mutagen mass",
    "mutagen sample",
    "mytocardia spore",
    "namalon",
    "nano spores",
    "nav coordinate",
    "necrathene",
    "neural sensors",
    "neurodes",
    "nistlepod",
    "nitain extract",
    "orokin cell",
    "orokin cipher",
    "oxium",
    "pathos clamp",
    "plastids",
    "platinum",
    "polymer bundle",
    "pustulite",
    "pyrol",
    "pyrotic alloy",
    "repeller systems",
    "riven sliver",
    "rubedo",
    "rune marrow",
    "saggen pearl",
    "salvage",
    "scintillant",
    "silphsela",
    "sola toroid",
    "somatic fibers",
    "spinal core section",
    "stela",
    "synthetic eidolon shard",
    "tasoma extract",
    "techrot chitin",
    "techrot motherboard",
    "tellurium",
    "temporal dust",
    "tepa nodule",
    "thaumica",
    "thermal sludge",
    "thrax plasm",
    "toroid",
    "tralok eyes",
    "travoride",
    "vainthorn",
    "vega toroid",
    "venerol",
    "vessel capillaries",
    "voidgel orb",
    "xenorhast",
    "yao shrub",
  ].map((n) => n.toLowerCase()),
);

const GENERIC_RESOURCE_PATTERNS = [
  /\b(alloy|gem|ore|fish|bait|residue|extract|spore|toroid|tepa|sludge|wisp|fragment|shard|sample|ampule|crystal|cell|plasm|marrow|lantern|lanthorn|fibers|chitin|motherboard)\b/i,
];

const FARMABLE_PART_NAME_RE =
  /\b(blueprint|barrel|receiver|stock|blade|handle|hilt|limb|limbs|string|grip|link|gauntlet|subcortex|head|motor|guard|pouch|stars|disc|ornament|chassis|core|heatsink|rivet|carapace|cerebrum|boot|chain|shaft|body|trigger|chamber|tip|edge|frame|spindle|casing|muzzle|rotor|coil|lens|emitter|pod|sack|stalk|spike|scythe|claw|hammer|axe|spear|shield|buckler|staff|whip|cord|pinion|cuff|reservoir|nozzle|drum|magazine|bolt|quiver|scope|sight|rail|shroud|breech|cylinder|slide|pommel|crossguard|component)\b/i;

function isPrerequisiteWeaponComponent(comp: WfcdComponentRaw): boolean {
  const unique = comp.uniqueName ?? "";
  if (
    unique.startsWith("/Lotus/Weapons/") &&
    !unique.includes("/WeaponParts/") &&
    !unique.includes("/Recipes/")
  ) {
    return true;
  }
  const compType = (comp.type ?? "").toLowerCase();
  return (
    compType === "primary" ||
    compType === "secondary" ||
    compType === "melee" ||
    compType === "rifle" ||
    compType === "shotgun" ||
    compType === "pistol" ||
    compType === "bow" ||
    compType === "sword"
  );
}

function isWeaponSpecificPartComponent(comp: WfcdComponentRaw): boolean {
  const name = (comp.name ?? "").trim();
  if (!name) return false;
  const lower = name.toLowerCase();

  if (GENERIC_RESOURCE_NAMES.has(lower)) return false;

  const unique = comp.uniqueName ?? "";
  const compType = (comp.type ?? "").toLowerCase();

  if (lower === "blueprint" || /\bblueprint\b/i.test(lower)) {
    return true;
  }

  if (isPrerequisiteWeaponComponent(comp)) {
    return true;
  }

  if (
    unique.includes("/WeaponParts/") ||
    unique.includes("/Recipes/Weapons/")
  ) {
    return true;
  }

  if (compType === "resource" || compType === "fish" || compType === "gem") {
    return false;
  }

  if (unique.includes("/Types/Items/MiscItems/")) {
    // Only keep MiscItems if they explicitly match a known weapon part noun
    return FARMABLE_PART_NAME_RE.test(lower);
  }

  if (FARMABLE_PART_NAME_RE.test(lower)) {
    return true;
  }

  if (GENERIC_RESOURCE_PATTERNS.some((re) => re.test(lower))) {
    return false;
  }

  return false;
}

export function extractWeaponParts(
  components: WfcdComponentRaw[] | undefined,
  fallbackDropHint?: string,
): WeaponPartEntry[] {
  const extracted: WeaponPartEntry[] = [];
  const seen = new Set<string>();

  for (const comp of components ?? []) {
    if (!isWeaponSpecificPartComponent(comp)) continue;
    const rawName = (comp.name ?? "").trim();
    if (!rawName) continue;

    const partSlug = toStableSlug(rawName);
    if (!partSlug || seen.has(partSlug)) continue;
    seen.add(partSlug);

    const count =
      typeof comp.itemCount === "number" &&
      Number.isFinite(comp.itemCount) &&
      comp.itemCount >= 1
        ? Math.floor(comp.itemCount)
        : 1;

    const dropHint = comp.drops?.find((d) => Boolean(d.location))?.location;

    extracted.push({
      id: partSlug,
      name: rawName,
      count,
      dropHint: dropHint?.trim() || undefined,
    });
  }

  if (extracted.length === 0) {
    return [
      {
        id: "blueprint",
        name: "Blueprint / Weapon",
        count: 1,
        dropHint: fallbackDropHint?.trim() || undefined,
      },
    ];
  }

  // Sort so Blueprint comes first, then parts alphabetically
  return extracted.sort((a, b) => {
    const aBp = a.id === "blueprint" || a.name.toLowerCase() === "blueprint";
    const bBp = b.id === "blueprint" || b.name.toLowerCase() === "blueprint";
    if (aBp && !bBp) return -1;
    if (!aBp && bBp) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function isCommonWeapon(raw: unknown, categoryFallback?: WeaponCategory): WeaponCatalogEntry | null {
  const parsed = WfcdWeaponRawSchema.safeParse(raw);
  if (!parsed.success) return null;
  const item = parsed.data;

  const name = item.name?.trim();
  if (!name) return null;

  const category = (item.category ?? categoryFallback) as WeaponCategory | undefined;
  if (category !== "Primary" && category !== "Secondary" && category !== "Melee") {
    return null;
  }

  if (item.masterable === false) return null;
  if (item.excludeFromCodex === true) return null;
  if (item.isPrime === true) return null;
  if (SPECIAL_VARIANT_RE.test(name)) return null;
  if (item.type && EXCLUDED_WEAPON_TYPE_RE.test(item.type)) return null;
  if (item.uniqueName && EXCLUDED_WEAPON_PATH_RE.test(item.uniqueName)) {
    return null;
  }

  const slug = toStableSlug(name);
  if (!slug) return null;

  const fallbackDrop = item.drops?.find((d) => Boolean(d.location))?.location;
  const parts = extractWeaponParts(item.components, fallbackDrop);

  return {
    id: `${category.toLowerCase()}:${slug}`,
    uniqueName: item.uniqueName,
    name,
    category,
    weaponType: item.type?.trim() || undefined,
    parts,
  };
}

/**
 * Parses and filters raw WFCD weapon lists (`Primary`, `Secondary`, `Melee`)
 * into deduplicated, alphabetically sorted common weapons with farmable parts.
 */
export function filterCommonWeapons(
  rawItems: unknown[],
  categoryFallback?: WeaponCategory,
): WeaponCatalogEntry[] {
  const byId = new Map<string, WeaponCatalogEntry>();

  for (const raw of rawItems) {
    const entry = isCommonWeapon(raw, categoryFallback);
    if (!entry || byId.has(entry.id)) continue;
    byId.set(entry.id, entry);
  }

  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}
