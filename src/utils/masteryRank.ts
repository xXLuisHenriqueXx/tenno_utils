export const MIN_MASTERY_RANK = 0;
export const MAX_MASTERY_RANK = 34; // MR 0–30 + Legendary Ranks L1–L4

export interface MasteryRankDailyCaps {
  masteryRank: number;
  label: string;
  standingCap: number;
  focusCap: number;
  tradesCap: number;
}

export function clampMasteryRank(mr: number): number {
  if (!Number.isFinite(mr)) return MIN_MASTERY_RANK;
  return Math.max(MIN_MASTERY_RANK, Math.min(MAX_MASTERY_RANK, Math.floor(mr)));
}

/**
 * Formats Mastery Rank as `MR 0`..`MR 30` or Legendary Ranks `L1`..`L4`.
 */
export function formatMasteryRank(mr: number): string {
  const clamped = clampMasteryRank(mr);
  if (clamped > 30) {
    return `L${clamped - 30}`;
  }
  return `MR ${clamped}`;
}

/** Daily Syndicate Standing Cap: 16,000 + (MR × 500) */
export function getDailyStandingCap(mr: number): number {
  return 16_000 + clampMasteryRank(mr) * 500;
}

/** Daily Focus Cap: 250,000 + (MR × 5,000) */
export function getDailyFocusCap(mr: number): number {
  return 250_000 + clampMasteryRank(mr) * 5_000;
}

/** Daily Trades Cap: equals MR */
export function getDailyTradesCap(mr: number): number {
  return clampMasteryRank(mr);
}

export function getMasteryRankDailyCaps(mr: number): MasteryRankDailyCaps {
  const masteryRank = clampMasteryRank(mr);
  return {
    masteryRank,
    label: formatMasteryRank(masteryRank),
    standingCap: getDailyStandingCap(masteryRank),
    focusCap: getDailyFocusCap(masteryRank),
    tradesCap: getDailyTradesCap(masteryRank),
  };
}
