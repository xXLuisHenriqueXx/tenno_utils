import { beforeEach, describe, expect, it } from "vitest";
import { HELMINTH_WARFRAMES } from "@/data/helminth";
import {
  createDefaultTennoProfile,
  getWishlistGoalProgress,
  normalizeTennoProfile,
  useTennoProfileStore,
} from "@/stores/tennoProfile.store";
import {
  clampMasteryRank,
  formatMasteryRank,
  getDailyFocusCap,
  getDailyStandingCap,
  getDailyTradesCap,
  getMasteryRankDailyCaps,
} from "./masteryRank";

describe("masteryRank daily cap calculations", () => {
  it("computes exact daily Standing, Focus, and Trades caps for MR 0, MR 30, and Legendary Ranks", () => {
    expect(getDailyStandingCap(0)).toBe(16_000);
    expect(getDailyFocusCap(0)).toBe(250_000);
    expect(getDailyTradesCap(0)).toBe(0);
    expect(formatMasteryRank(0)).toBe("MR 0");

    expect(getDailyStandingCap(16)).toBe(24_000);
    expect(getDailyFocusCap(16)).toBe(330_000);
    expect(getDailyTradesCap(16)).toBe(16);

    expect(getDailyStandingCap(30)).toBe(31_000);
    expect(getDailyFocusCap(30)).toBe(400_000);
    expect(getDailyTradesCap(30)).toBe(30);
    expect(formatMasteryRank(30)).toBe("MR 30");

    // Legendary 4 = MR 34
    const l4 = getMasteryRankDailyCaps(34);
    expect(l4.label).toBe("L4");
    expect(l4.standingCap).toBe(33_000);
    expect(l4.focusCap).toBe(420_000);
    expect(l4.tradesCap).toBe(34);
  });

  it("clamps out-of-range or NaN Mastery Rank values safely", () => {
    expect(clampMasteryRank(-5)).toBe(0);
    expect(clampMasteryRank(99)).toBe(34);
    expect(clampMasteryRank(Number.NaN)).toBe(0);
    expect(formatMasteryRank(31)).toBe("L1");
  });
});

describe("tennoProfile store (wishlist & helminth)", () => {
  beforeEach(() => {
    useTennoProfileStore.setState(createDefaultTennoProfile());
  });

  it("manages wishlist goals with mixed checkbox and counter sub-items and calculates progress", () => {
    const store = useTennoProfileStore.getState();

    const goal = store.addWishlistGoal({
      title: "Torid Incarnon",
      sourceNote: "SP Circuit Week B",
      pinned: true,
      subItems: [
        { label: "Incarnon Adapter", kind: "checkbox" },
        { label: "Pathos Clamps", kind: "counter", target: 20 },
      ],
    });
    expect(goal).not.toBeNull();

    const [adapter, clamps] = goal!.subItems;
    useTennoProfileStore.getState().toggleWishlistSubItem(goal!.id, adapter.id);
    useTennoProfileStore
      .getState()
      .incrementWishlistSubItem(goal!.id, clamps.id, 10);

    const updated = useTennoProfileStore
      .getState()
      .wishlist.find((g) => g.id === goal!.id)!;
    const progress = getWishlistGoalProgress(updated);
    // (1/1 + 10/20) / 2 = 75%
    expect(progress.percent).toBe(75);
    expect(progress.completedSubItems).toBe(1);
    expect(progress.isCompleted).toBe(false);

    useTennoProfileStore
      .getState()
      .incrementWishlistSubItem(goal!.id, clamps.id, 10);
    const doneGoal = useTennoProfileStore
      .getState()
      .wishlist.find((g) => g.id === goal!.id)!;
    expect(getWishlistGoalProgress(doneGoal).isCompleted).toBe(true);
  });

  it("tracks Helminth subsumes including dynamic WFCD slugs and ignores invalid IDs", () => {
    const store = useTennoProfileStore.getState();
    expect(HELMINTH_WARFRAMES.length).toBeGreaterThanOrEqual(55);

    store.toggleSubsumedWarframe("rhino");
    store.toggleSubsumedWarframe("grendel");
    store.toggleSubsumedWarframe("oraxia");
    store.toggleSubsumedWarframe("bad id with spaces!");

    expect(useTennoProfileStore.getState().subsumedWarframes).toEqual([
      "rhino",
      "grendel",
      "oraxia",
    ]);

    store.toggleSubsumedWarframe("rhino");
    expect(useTennoProfileStore.getState().subsumedWarframes).toEqual([
      "grendel",
      "oraxia",
    ]);

    const normalized = normalizeTennoProfile({
      masteryRank: 32,
      subsumedWarframes: ["rhino", "rhino", "invalid id!"],
    });
    expect(normalized.masteryRank).toBe(32);
    expect(normalized.subsumedWarframes).toEqual(["rhino"]);
  });
});
