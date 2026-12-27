import { getNextWeeklyResetUtc, getUtcWeekKey } from "@/utils/utcResets";

export interface IncarnonWeekEntry {
  letter: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";
  weapons: readonly [string, string, string, string, string];
}

/**
 * Deterministic 8-week Steel Path Circuit Incarnon Genesis cycle (Weeks A–H).
 * Anchored to Monday 2024-10-07 00:00:00 UTC (Week A).
 */
export const INCARNON_ROTATION_WEEKS: readonly IncarnonWeekEntry[] = [
  {
    letter: "A",
    weapons: ["Braton", "Lato", "Skana", "Paris", "Kunai"],
  },
  {
    letter: "B",
    weapons: ["Boar", "Gammacor", "Angstrum", "Gorgon", "Anku"],
  },
  {
    letter: "C",
    weapons: ["Bo", "Latron", "Furis", "Furax", "Strun"],
  },
  {
    letter: "D",
    weapons: ["Lex", "Magistar", "Boltor", "Bronco", "Ceramic Dagger"],
  },
  {
    letter: "E",
    weapons: ["Torid", "Dual Toxocyst", "Dual Ichor", "Miter", "Atomos"],
  },
  {
    letter: "F",
    weapons: ["Ack & Brunt", "Soma", "Vasto", "Nami Solo", "Burston"],
  },
  {
    letter: "G",
    weapons: ["Zylok", "Sibear", "Dread", "Despair", "Hate"],
  },
  {
    letter: "H",
    weapons: ["Dera", "Sybaris", "Cestra", "Sicarus", "Okina"],
  },
] as const;

export const INCARNON_ANCHOR_UTC_MS = Date.UTC(2024, 9, 7, 0, 0, 0, 0); // 2024-10-07T00:00:00.000Z (Monday)
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export interface ScheduledIncarnonWeek {
  index: number;
  week: IncarnonWeekEntry;
  startsAt: Date;
  endsAt: Date;
}

export interface IncarnonSchedule {
  current: ScheduledIncarnonWeek;
  upcoming: ScheduledIncarnonWeek[];
}

function getMondayStartUtcMs(date: Date | number = Date.now()): number {
  const weekKey = getUtcWeekKey(date);
  return new Date(`${weekKey}T00:00:00.000Z`).getTime();
}

export function getIncarnonWeekIndex(date: Date | number = Date.now()): number {
  const mondayMs = getMondayStartUtcMs(date);
  const diffWeeks = Math.round((mondayMs - INCARNON_ANCHOR_UTC_MS) / WEEK_MS);
  const len = INCARNON_ROTATION_WEEKS.length;
  return ((diffWeeks % len) + len) % len;
}

export function getCurrentIncarnonRotation(
  date: Date | number = Date.now(),
): IncarnonWeekEntry {
  return INCARNON_ROTATION_WEEKS[getIncarnonWeekIndex(date)];
}

export function getIncarnonSchedule(
  date: Date | number = Date.now(),
  upcomingCount = 3,
): IncarnonSchedule {
  const currentMondayMs = getMondayStartUtcMs(date);
  const currentIndex = getIncarnonWeekIndex(currentMondayMs);
  const len = INCARNON_ROTATION_WEEKS.length;

  const current: ScheduledIncarnonWeek = {
    index: currentIndex,
    week: INCARNON_ROTATION_WEEKS[currentIndex],
    startsAt: new Date(currentMondayMs),
    endsAt: getNextWeeklyResetUtc(currentMondayMs),
  };

  const safeCount = Math.max(0, Math.min(len - 1, Math.floor(upcomingCount)));
  const upcoming: ScheduledIncarnonWeek[] = [];

  for (let offset = 1; offset <= safeCount; offset += 1) {
    const idx = (currentIndex + offset) % len;
    const startMs = currentMondayMs + offset * WEEK_MS;
    upcoming.push({
      index: idx,
      week: INCARNON_ROTATION_WEEKS[idx],
      startsAt: new Date(startMs),
      endsAt: new Date(startMs + WEEK_MS),
    });
  }

  return { current, upcoming };
}

/**
 * Returns the weapon names from an Incarnon week that match any active
 * Farm Wishlist goal title (case-insensitive substring match).
 */
export function findWishlistMatchingIncarnons(
  weapons: readonly string[],
  activeGoalTitles: readonly string[],
): string[] {
  if (activeGoalTitles.length === 0) return [];
  const normalizedTitles = activeGoalTitles
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  return weapons.filter((weapon) => {
    const lowerWeapon = weapon.toLowerCase();
    return normalizedTitles.some(
      (title) =>
        title.includes(lowerWeapon) ||
        (title.length >= 3 && lowerWeapon.includes(title)),
    );
  });
}
