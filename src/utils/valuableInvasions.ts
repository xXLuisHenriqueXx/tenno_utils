import type { Invasion } from "@/lib/api/schemas";
import { getInvasionIndividualsInfos } from "./getInvasionIndividualsInfos";

export interface ValuableRewardMatcher {
  id: string;
  labelPt: string;
  labelEn: string;
  pattern: RegExp;
}

export const VALUABLE_REWARD_MATCHERS: ValuableRewardMatcher[] = [
  {
    id: "catalyst",
    labelPt: "Catalisador Orokin",
    labelEn: "Orokin Catalyst",
    pattern: /\b(orokin\s+catalyst|catalisador\s+orokin|catalyst)\b/i,
  },
  {
    id: "reactor",
    labelPt: "Reator Orokin",
    labelEn: "Orokin Reactor",
    pattern: /\b(orokin\s+reactor|reator\s+orokin|reactor)\b/i,
  },
  {
    id: "forma",
    labelPt: "Forma",
    labelEn: "Forma",
    pattern: /\bforma\b/i,
  },
  {
    id: "exilus",
    labelPt: "Exilus",
    labelEn: "Exilus",
    pattern: /\bexilus\b/i,
  },
  {
    id: "wraith-vandal",
    labelPt: "Wraith / Vandal",
    labelEn: "Wraith / Vandal",
    pattern: /\b(wraith|vandal)\b/i,
  },
];

function collectRewardTexts(invasion: Invasion): string[] {
  const texts: string[] = [];

  for (const side of [invasion.attacker, invasion.defender]) {
    const reward = side?.reward;
    if (!reward) continue;
    if (reward.asString) texts.push(reward.asString);
    for (const item of reward.items) {
      if (item) texts.push(item);
    }
    for (const counted of reward.countedItems) {
      if (counted.type) texts.push(counted.type);
      if (counted.key) texts.push(counted.key);
    }
  }

  for (const rewardType of invasion.rewardTypes) {
    if (rewardType) texts.push(rewardType);
  }

  // Also include normalized display labels from helper
  const attackerInfo = getInvasionIndividualsInfos(invasion.attacker);
  const defenderInfo = getInvasionIndividualsInfos(invasion.defender);
  if (attackerInfo.reward !== "No reward") texts.push(attackerInfo.reward);
  if (defenderInfo.reward !== "No reward") texts.push(defenderInfo.reward);

  return texts;
}

export function getValuableRewardMatches(
  invasion: Invasion,
): ValuableRewardMatcher[] {
  const haystack = collectRewardTexts(invasion).join(" | ");
  if (!haystack) return [];

  return VALUABLE_REWARD_MATCHERS.filter((matcher) =>
    matcher.pattern.test(haystack),
  );
}

export function isValuableInvasion(invasion: Invasion): boolean {
  return getValuableRewardMatches(invasion).length > 0;
}

export interface PartitionedInvasions {
  valuable: Array<{
    invasion: Invasion;
    matches: ValuableRewardMatcher[];
  }>;
  common: Invasion[];
}

export function partitionInvasions(
  invasions: Invasion[],
): PartitionedInvasions {
  const valuable: PartitionedInvasions["valuable"] = [];
  const common: Invasion[] = [];

  for (const invasion of invasions) {
    const matches = getValuableRewardMatches(invasion);
    if (matches.length > 0) {
      valuable.push({ invasion, matches });
    } else {
      common.push(invasion);
    }
  }

  return { valuable, common };
}
