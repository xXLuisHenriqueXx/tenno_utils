import { describe, expect, it } from "vitest";
import {
  INCARNON_ANCHOR_UTC_MS,
  findWishlistMatchingIncarnons,
  getCurrentIncarnonRotation,
  getIncarnonSchedule,
  getIncarnonWeekIndex,
} from "./incarnon-rotations";

describe("incarnon-rotations deterministic UTC schedule", () => {
  it("anchors Week A on Monday 2024-10-07 00:00 UTC and advances on weekly UTC rollover", () => {
    const weekA = new Date(INCARNON_ANCHOR_UTC_MS);
    expect(getIncarnonWeekIndex(weekA)).toBe(0);
    expect(getCurrentIncarnonRotation(weekA).letter).toBe("A");

    // Sunday 20:59:59 BRT = Sunday 23:59:59 UTC (still Week A)
    const beforeRolloverBrt = new Date("2024-10-13T20:59:59.000-03:00");
    expect(getCurrentIncarnonRotation(beforeRolloverBrt).letter).toBe("A");

    // Sunday 21:00:00 BRT = Monday 00:00:00 UTC (flips immediately to Week B)
    const atRolloverBrt = new Date("2024-10-13T21:00:00.000-03:00");
    expect(getCurrentIncarnonRotation(atRolloverBrt).letter).toBe("B");
  });

  it("wraps cleanly after Week H back to Week A and returns upcoming 3 weeks", () => {
    // 7 weeks after anchor = Week H (index 7)
    const weekH = new Date(INCARNON_ANCHOR_UTC_MS + 7 * 7 * 86_400_000);
    const schedule = getIncarnonSchedule(weekH, 3);

    expect(schedule.current.week.letter).toBe("H");
    expect(schedule.upcoming.map((u) => u.week.letter)).toEqual(["A", "B", "C"]);
    expect(schedule.upcoming[0]?.startsAt.toISOString()).toBe(
      schedule.current.endsAt.toISOString(),
    );
  });

  it("matches Incarnon weapons against active Farm Wishlist titles", () => {
    const weekEWeapons = [
      "Torid",
      "Dual Toxocyst",
      "Dual Ichor",
      "Miter",
      "Atomos",
    ];
    const matches = findWishlistMatchingIncarnons(weekEWeapons, [
      "Protea Prime",
      "Torid Incarnon",
      "dual toxocyst",
    ]);

    expect(matches).toEqual(["Torid", "Dual Toxocyst"]);
  });
});
