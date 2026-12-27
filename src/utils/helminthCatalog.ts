import { z } from "zod";
import { HELMINTH_WARFRAMES } from "@/data/helminth";

export interface HelminthCatalogEntry {
  id: string; // Stable lowercase slug (e.g. "rhino", "cyte-09")
  uniqueName?: string;
  name: string;
  ability?: string;
  description?: string;
}

const WfcdAbilitySchema = z.looseObject({
  name: z.string().optional(),
  description: z.string().optional(),
});

export const WfcdWarframeRawSchema = z.looseObject({
  uniqueName: z.string().optional(),
  name: z.string().optional(),
  category: z.string().optional(),
  productCategory: z.string().optional(),
  isPrime: z.boolean().optional(),
  excludeFromCodex: z.boolean().optional(),
  description: z.string().optional(),
  abilities: z.array(WfcdAbilitySchema).optional(),
});

export type WfcdWarframeRaw = z.infer<typeof WfcdWarframeRawSchema>;

const KNOWN_HELMINTH_BY_ID = new Map(
  HELMINTH_WARFRAMES.map((wf) => [wf.id, wf]),
);

const EXCLUDED_NAMES_RE =
  /\b(prime|umbra|voidrig|bonewidow|archwing|stalker|helminth|k-drive|operator|drifter)\b/i;

const EXCLUDED_UNIQUE_PATH_RE =
  /(archwing|mech|necramech|prime|umbra|stalker|pvpsuit|kdrive)/i;

export function toStableSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Strictly filters raw WFCD `Warframes.json` entries down to base Warframes
 * eligible for Helminth subsumption, sorted alphabetically by name.
 */
export function filterHelminthWarframes(
  rawList: unknown,
): HelminthCatalogEntry[] {
  if (!Array.isArray(rawList)) {
    return getFallbackHelminthCatalog();
  }

  const byId = new Map<string, HelminthCatalogEntry>();

  for (const raw of rawList) {
    const parsed = WfcdWarframeRawSchema.safeParse(raw);
    if (!parsed.success) continue;
    const item = parsed.data;

    const name = item.name?.trim();
    if (!name) continue;

    // Must be a regular playable Warframe suit (excludes Necramechs / Archwings)
    if (item.category && item.category !== "Warframes") continue;
    if (item.productCategory && item.productCategory !== "Suits") continue;
    if (item.excludeFromCodex === true) continue;
    if (item.isPrime === true) continue;
    if (EXCLUDED_NAMES_RE.test(name)) continue;
    if (item.uniqueName && EXCLUDED_UNIQUE_PATH_RE.test(item.uniqueName)) {
      continue;
    }

    // Exclude base variant suffixes like "(Exalted)" or test placeholders
    if (/\b(test|placeholder|exalted)\b/i.test(name)) continue;

    const id = toStableSlug(name);
    if (!id || byId.has(id)) continue;

    const known = KNOWN_HELMINTH_BY_ID.get(id);
    byId.set(id, {
      id,
      uniqueName: item.uniqueName,
      name,
      ability: known?.ability,
      description: item.description?.trim() || undefined,
    });
  }

  if (byId.size === 0) {
    return getFallbackHelminthCatalog();
  }

  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getFallbackHelminthCatalog(): HelminthCatalogEntry[] {
  return HELMINTH_WARFRAMES.map((wf) => ({
    id: wf.id,
    name: wf.name,
    ability: wf.ability,
  })).sort((a, b) => a.name.localeCompare(b.name));
}
