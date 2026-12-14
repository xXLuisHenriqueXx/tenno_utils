import { describe, expect, it } from "vitest";
import {
  getDailyResetRemainingMs,
  getNextDailyResetUtc,
  getNextWeeklyResetUtc,
  getUtcDayKey,
  getUtcResetSchedule,
  getUtcWeekKey,
  getWeeklyResetRemainingMs,
} from "./utcResets";
import { getWarframeWeekKey } from "./getWarframeWeekKey";

describe("UTC reset calculations", () => {
  it("computes exact daily UTC day key and next daily reset at 00:00 UTC", () => {
    // 1 second before midnight UTC
    const beforeMidnight = new Date("2026-12-14T23:59:59.000Z");
    expect(getUtcDayKey(beforeMidnight)).toBe("2026-12-14");
    expect(getNextDailyResetUtc(beforeMidnight).toISOString()).toBe(
      "2026-12-15T00:00:00.000Z",
    );
    expect(getDailyResetRemainingMs(beforeMidnight)).toBe(1000);

    // Exact midnight UTC flips immediately to the new day and targets next day
    const exactMidnight = new Date("2026-12-15T00:00:00.000Z");
    expect(getUtcDayKey(exactMidnight)).toBe("2026-12-15");
    expect(getNextDailyResetUtc(exactMidnight).toISOString()).toBe(
      "2026-12-16T00:00:00.000Z",
    );
    expect(getDailyResetRemainingMs(exactMidnight)).toBe(24 * 60 * 60 * 1000);
  });

  it("handles negative timezone offsets like BRT (UTC-3) on Sunday night weekly rollover", () => {
    // Sunday 20:59:59 BRT = Sunday 23:59:59 UTC (1s before weekly reset)
    const sundayNightBrtBeforeReset = new Date("2026-12-13T20:59:59.000-03:00");
    expect(getUtcDayKey(sundayNightBrtBeforeReset)).toBe("2026-12-13");
    expect(getUtcWeekKey(sundayNightBrtBeforeReset)).toBe("2026-12-07");
    expect(getWarframeWeekKey(sundayNightBrtBeforeReset)).toBe("2026-12-07");
    expect(getNextDailyResetUtc(sundayNightBrtBeforeReset).toISOString()).toBe(
      "2026-12-14T00:00:00.000Z",
    );
    expect(getNextWeeklyResetUtc(sundayNightBrtBeforeReset).toISOString()).toBe(
      "2026-12-14T00:00:00.000Z",
    );
    expect(getWeeklyResetRemainingMs(sundayNightBrtBeforeReset)).toBe(1000);

    // Sunday 21:00:00 BRT = Monday 00:00:00 UTC (exact weekly reset)
    const sundayNightBrtAtReset = new Date("2026-12-13T21:00:00.000-03:00");
    expect(getUtcDayKey(sundayNightBrtAtReset)).toBe("2026-12-14");
    expect(getUtcWeekKey(sundayNightBrtAtReset)).toBe("2026-12-14");
    expect(getNextWeeklyResetUtc(sundayNightBrtAtReset).toISOString()).toBe(
      "2026-12-21T00:00:00.000Z",
    );
    expect(getWeeklyResetRemainingMs(sundayNightBrtAtReset)).toBe(
      7 * 24 * 60 * 60 * 1000,
    );
  });

  it("handles positive timezone offsets like JST (UTC+9) and month/year boundaries", () => {
    // 2026-12-31 23:30 UTC -> 2027-01-01 08:30 JST (still Dec 31 UTC!)
    const yearEndJst = new Date("2027-01-01T08:30:00.000+09:00");
    expect(getUtcDayKey(yearEndJst)).toBe("2026-12-31");
    expect(getNextDailyResetUtc(yearEndJst).toISOString()).toBe(
      "2027-01-01T00:00:00.000Z",
    );
    // Dec 31, 2026 is a Thursday -> week started Mon Dec 28, next reset Mon Jan 4, 2027
    expect(getUtcWeekKey(yearEndJst)).toBe("2026-12-28");
    expect(getNextWeeklyResetUtc(yearEndJst).toISOString()).toBe(
      "2027-01-04T00:00:00.000Z",
    );
  });

  it("returns a consistent full schedule object", () => {
    const midWeek = new Date("2026-12-16T12:00:00.000Z"); // Wednesday noon UTC
    const schedule = getUtcResetSchedule(midWeek);

    expect(schedule.dayKey).toBe("2026-12-16");
    expect(schedule.weekKey).toBe("2026-12-14");
    expect(schedule.nextDailyReset.toISOString()).toBe(
      "2026-12-17T00:00:00.000Z",
    );
    expect(schedule.nextWeeklyReset.toISOString()).toBe(
      "2026-12-21T00:00:00.000Z",
    );
    expect(schedule.dailyRemainingMs).toBe(12 * 60 * 60 * 1000);
    expect(schedule.weeklyRemainingMs).toBe(
      (4 * 24 + 12) * 60 * 60 * 1000,
    );
  });
});
