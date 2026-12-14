import type { Fissure } from "@/lib/api/schemas";
import { sortFissures } from "./sortFissures";

export type FissureDifficulty = "all" | "normal" | "steelPath";

export const FISSURE_MISSION_TYPES = [
  "Capture",
  "Exterminate",
  "Rescue",
  "Void Cascade",
  "Disruption",
  "Sabotage",
  "Survival",
  "Defense",
  "Mobile Defense",
  "Spy",
] as const;

export const FAST_FARM_MISSION_TYPES = [
  "capture",
  "exterminate",
  "rescue",
  "sabotage",
] as const;

export interface FissureFilterCriteria {
  difficulty: FissureDifficulty;
  includeStorms: boolean;
  tiers: string[];
  missionTypes: string[];
  fastFarmOnly: boolean;
  omniaOnly: boolean;
}

export function normalizeMissionType(fissure: Fissure): string {
  return (fissure.missionTypeKey ?? fissure.missionType ?? "")
    .trim()
    .toLowerCase();
}

export function isOmniaFissure(fissure: Fissure): boolean {
  return (fissure.tier ?? "").trim().toLowerCase() === "omnia";
}

export function isFastFarmMission(fissure: Fissure): boolean {
  const mission = normalizeMissionType(fissure);
  return FAST_FARM_MISSION_TYPES.some(
    (fast) => mission === fast || mission.includes(fast),
  );
}

export function matchesFissureCriteria(
  fissure: Fissure,
  criteria: FissureFilterCriteria,
): boolean {
  if (fissure.expired) return false;

  // Void Storms (Railjack) are excluded unless explicitly enabled
  if (fissure.isStorm && !criteria.includeStorms) {
    return false;
  }

  // Difficulty filter applies to star-chart fissures (and storms when included)
  if (!fissure.isStorm) {
    if (criteria.difficulty === "normal" && fissure.isHard) {
      return false;
    }
    if (criteria.difficulty === "steelPath" && !fissure.isHard) {
      return false;
    }
  }

  // Dedicated Omnia Fissures toggle
  if (criteria.omniaOnly && !isOmniaFissure(fissure)) {
    return false;
  }

  // Relic tier filter
  if (criteria.tiers.length > 0) {
    const allowedTiers = new Set(criteria.tiers.map((t) => t.toLowerCase()));
    const tier = (fissure.tier ?? "").toLowerCase();
    if (!tier || !allowedTiers.has(tier)) {
      return false;
    }
  }

  // Fast Farm preset
  if (criteria.fastFarmOnly && !isFastFarmMission(fissure)) {
    return false;
  }

  // Explicit mission type filter
  if (criteria.missionTypes.length > 0) {
    const mission = normalizeMissionType(fissure);
    const matchesAny = criteria.missionTypes.some((type) => {
      const target = type.trim().toLowerCase();
      return mission === target || mission.includes(target);
    });
    if (!matchesAny) {
      return false;
    }
  }

  return true;
}

export function filterAndSortFissures(
  fissures: Fissure[],
  criteria: FissureFilterCriteria,
): Fissure[] {
  const filtered = fissures.filter((fissure) =>
    matchesFissureCriteria(fissure, criteria),
  );
  return sortFissures(filtered);
}
