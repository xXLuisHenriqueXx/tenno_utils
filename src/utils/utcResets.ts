export interface UtcResetSchedule {
  dayKey: string;
  weekKey: string;
  nextDailyReset: Date;
  nextWeeklyReset: Date;
  dailyRemainingMs: number;
  weeklyRemainingMs: number;
}

function toDate(input: Date | number = Date.now()): Date {
  return input instanceof Date ? new Date(input.getTime()) : new Date(input);
}

/**
 * Returns the current Warframe UTC day key (`YYYY-MM-DD`).
 * Daily reset occurs every day at 00:00:00.000 UTC.
 */
export function getUtcDayKey(date: Date | number = Date.now()): string {
  const utc = toDate(date);
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the Monday `YYYY-MM-DD` key for the current Warframe UTC week.
 * Weekly reset occurs every Monday at 00:00:00.000 UTC (Sunday 21:00 BRT).
 */
export function getUtcWeekKey(date: Date | number = Date.now()): string {
  const utc = toDate(date);
  const dayOfWeek = utc.getUTCDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const mondayUtc = new Date(
    Date.UTC(
      utc.getUTCFullYear(),
      utc.getUTCMonth(),
      utc.getUTCDate() - daysSinceMonday,
      0,
      0,
      0,
      0,
    ),
  );

  return getUtcDayKey(mondayUtc);
}

/**
 * Returns the exact Date of the next Daily Reset (00:00:00.000 UTC).
 * If `date` is exactly 00:00:00.000 UTC, returns the following day's 00:00 UTC.
 */
export function getNextDailyResetUtc(date: Date | number = Date.now()): Date {
  const utc = toDate(date);
  return new Date(
    Date.UTC(
      utc.getUTCFullYear(),
      utc.getUTCMonth(),
      utc.getUTCDate() + 1,
      0,
      0,
      0,
      0,
    ),
  );
}

/**
 * Returns the exact Date of the next Weekly Reset (Monday 00:00:00.000 UTC).
 * If `date` is Monday 00:00:00.000 UTC (or later on Monday), returns next week's Monday 00:00 UTC.
 */
export function getNextWeeklyResetUtc(date: Date | number = Date.now()): Date {
  const utc = toDate(date);
  const utcDay = utc.getUTCDay();
  const daysUntilNextMonday = (8 - utcDay) % 7 || 7;

  return new Date(
    Date.UTC(
      utc.getUTCFullYear(),
      utc.getUTCMonth(),
      utc.getUTCDate() + daysUntilNextMonday,
      0,
      0,
      0,
      0,
    ),
  );
}

export function getDailyResetRemainingMs(
  date: Date | number = Date.now(),
): number {
  const nowMs = toDate(date).getTime();
  return Math.max(0, getNextDailyResetUtc(nowMs).getTime() - nowMs);
}

export function getWeeklyResetRemainingMs(
  date: Date | number = Date.now(),
): number {
  const nowMs = toDate(date).getTime();
  return Math.max(0, getNextWeeklyResetUtc(nowMs).getTime() - nowMs);
}

export function getUtcResetSchedule(
  date: Date | number = Date.now(),
): UtcResetSchedule {
  const nowMs = toDate(date).getTime();
  const nextDailyReset = getNextDailyResetUtc(nowMs);
  const nextWeeklyReset = getNextWeeklyResetUtc(nowMs);

  return {
    dayKey: getUtcDayKey(nowMs),
    weekKey: getUtcWeekKey(nowMs),
    nextDailyReset,
    nextWeeklyReset,
    dailyRemainingMs: Math.max(0, nextDailyReset.getTime() - nowMs),
    weeklyRemainingMs: Math.max(0, nextWeeklyReset.getTime() - nowMs),
  };
}
