import { SECTION_IDS } from "@/stores/preferences.store";
import type { SectionId } from "@/stores/preferences.store";

export const LAYOUT_PROFILE_IDS = [
  "full",
  "relicFarm",
  "resetEndgame",
  "openWorld",
] as const;

export type LayoutProfileId = (typeof LAYOUT_PROFILE_IDS)[number];

export interface LayoutProfileDefinition {
  id: LayoutProfileId;
  labelPt: string;
  labelEn: string;
  /** `null` means use all user-enabled sections in user order */
  sections: readonly SectionId[] | null;
}

export const LAYOUT_PROFILES: readonly LayoutProfileDefinition[] = [
  {
    id: "full",
    labelPt: "Completo",
    labelEn: "Full",
    sections: null,
  },
  {
    id: "relicFarm",
    labelPt: "Farm de Relíquia",
    labelEn: "Relic Farm",
    sections: ["fissures", "farmWishlist", "foundry", "trade"],
  },
  {
    id: "resetEndgame",
    labelPt: "Reset / Endgame",
    labelEn: "Reset / Endgame",
    sections: [
      "weeklyActivities",
      "duviriCircuit",
      "nightwave",
      "steelPath",
      "voidTrader",
      "varzia",
      "adversary",
    ],
  },
  {
    id: "openWorld",
    labelPt: "Mundo Aberto",
    labelEn: "Open World",
    sections: ["cycles", "alerts", "invasions"],
  },
] as const;

export const SECTION_SEARCH_KEYWORDS: Record<SectionId, string> = {
  cycles: "cetus plains eidolon vallis fortuna cambion deimos duviri zariman earth cycles ciclos dia noite",
  fissures: "void fissures fissuras reliquia relic lith meso neo axi requiem omnia steel path capture exterminate",
  voidTrader: "baro kiteer void trader ducats primed relay",
  varzia: "varzia prime resurgence vault aya regal aya",
  steelPath: "teshin steel path honors umbra forma essence percurso aco",
  duviriCircuit: "duviri circuit circuito incarnon spiral espiral torid",
  farmWishlist: "wishlist farm metas objetivos prime parts pathos clamps",
  foundry: "foundry forja timer forma arma weapon warframe craft",
  trade: "trade platina platinum warframe market venda compra sell buy",
  adversary: "adversary lich kuva sister parvos requiem oull technocyte coda antivirus",
  helminth: "helminth subsume warframes habilidades abilities",
  weaponsTracker: "weapons armas primary secondary melee partes parts blueprint farm",
  alerts: "alerts alertas",
  invasions: "invasions invasoes catalyst catalisador reactor reator forma exilus wraith vandal fieldron",
  sortie: "sortie incursao diaria",
  archonHunt: "archon hunt arcontes shard",
  arbitration: "arbitration arbitragem vitus",
  nightwave: "nightwave desafios acts elite weekly daily",
  archimedeas: "archimedea deep temporal arquimedia",
  events: "events eventos fomorian razorback",
  weeklyActivities: "checklist daily weekly diario semanal netracells sortie standing focus",
};

/**
 * Resolves the ordered list of visible sections according to layout profile,
 * gameplay mode, manual pins, and optional global quick search query.
 * Never mutates the user's manual `pinnedSections`.
 */
export function resolveVisibleSections(params: {
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
  pinnedSections: SectionId[];
  gameplayMode: boolean;
  layoutProfile: LayoutProfileId;
  quickSearchQuery?: string;
  sectionTitles?: Partial<Record<SectionId, string>>;
}): SectionId[] {
  const {
    sectionOrder,
    hiddenSections,
    pinnedSections,
    gameplayMode,
    layoutProfile,
    quickSearchQuery = "",
    sectionTitles = {},
  } = params;

  const hiddenSet = new Set(hiddenSections);
  const profile = LAYOUT_PROFILES.find((p) => p.id === layoutProfile);

  let ordered: SectionId[];
  if (profile && profile.sections) {
    // Respect preset priority order without mutating user's hidden/pinned preferences
    ordered = [...profile.sections];
  } else {
    const seen = new Set<SectionId>();
    ordered = [];
    for (const id of sectionOrder) {
      if (!hiddenSet.has(id) && !seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
    // Defense-in-depth: ensure any newly introduced section not yet present in
    // persisted `sectionOrder` is still displayed in Full mode.
    for (const id of SECTION_IDS) {
      if (!hiddenSet.has(id) && !seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
  }

  if (gameplayMode) {
    const pinnedSet = new Set(pinnedSections);
    const pinnedInView = ordered.filter((id) => pinnedSet.has(id));
    if (pinnedInView.length > 0) {
      ordered = pinnedInView;
    }
  }

  const query = quickSearchQuery.trim().toLowerCase();
  if (!query) return ordered;

  return ordered.filter((id) => {
    const title = (sectionTitles[id] ?? "").toLowerCase();
    const keywords = SECTION_SEARCH_KEYWORDS[id];
    return title.includes(query) || keywords.includes(query) || id.toLowerCase().includes(query);
  });
}
