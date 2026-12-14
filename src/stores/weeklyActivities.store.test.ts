import { beforeEach, describe, expect, it } from "vitest";
import {
  createDefaultChecklistState,
  migrateChecklistState,
  parseImportedChecklist,
  serializeChecklist,
  useWeeklyActivitiesStore,
} from "./weeklyActivities.store";

describe("weeklyActivities (daily + weekly checklist) store", () => {
  const mondayNoon = new Date("2026-12-14T12:00:00.000Z");

  beforeEach(() => {
    useWeeklyActivitiesStore.setState(createDefaultChecklistState(mondayNoon));
  });

  it("migrates legacy v0 completedIds safely without losing progress", () => {
    const legacy = {
      weekKey: "2026-12-14",
      completedIds: ["maroo", "netracells", "archon-hunt", "non-existent-id"],
    };

    const migrated = migrateChecklistState(legacy, 0, mondayNoon);

    expect(migrated.weekKey).toBe("2026-12-14");
    expect(migrated.dayKey).toBe("2026-12-14");
    expect(migrated.weeklyProgress["maroo"]).toBe(1);
    expect(migrated.weeklyProgress["netracells"]).toBe(5);
    expect(migrated.weeklyProgress["archon-hunt"]).toBe(3);
    expect(migrated.weeklyProgress["non-existent-id"]).toBeUndefined();
    expect(migrated.order.daily.length).toBeGreaterThan(0);
    expect(migrated.order.weekly.length).toBeGreaterThan(0);
  });

  it("supports fractional increment, decrement, clamping, and click-to-complete toggle", () => {
    const store = useWeeklyActivitiesStore.getState();

    // Netracells target is 5
    store.incrementActivity("netracells", mondayNoon);
    store.incrementActivity("netracells", mondayNoon);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(2);

    store.decrementActivity("netracells", mondayNoon);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(1);

    // Click to complete jumps directly to target (5)
    store.toggleActivity("netracells", mondayNoon);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(5);

    // Incrementing past target clamps at 5
    store.incrementActivity("netracells", mondayNoon);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(5);

    // Toggling again resets to 0 (deleted from map)
    store.toggleActivity("netracells", mondayNoon);
    expect(
      useWeeklyActivitiesStore.getState().weeklyProgress["netracells"],
    ).toBeUndefined();

    // Decrementing at 0 stays at 0
    store.decrementActivity("netracells", mondayNoon);
    expect(
      useWeeklyActivitiesStore.getState().weeklyProgress["netracells"],
    ).toBeUndefined();
  });

  it("resets daily progress at 00:00 UTC while keeping weekly progress, and resets weekly on Monday 00:00 UTC", () => {
    const store = useWeeklyActivitiesStore.getState();

    store.toggleActivity("daily-sortie", mondayNoon);
    store.incrementActivity("netracells", mondayNoon);

    expect(
      useWeeklyActivitiesStore.getState().dailyProgress["daily-sortie"],
    ).toBe(3);
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(1);

    // Next day Tuesday 00:00 UTC -> daily clears, weekly remains
    const tuesdayReset = new Date("2026-12-15T00:00:00.000Z");
    useWeeklyActivitiesStore.getState().syncResets(tuesdayReset);

    expect(useWeeklyActivitiesStore.getState().dayKey).toBe("2026-12-15");
    expect(useWeeklyActivitiesStore.getState().dailyProgress).toEqual({});
    expect(useWeeklyActivitiesStore.getState().weeklyProgress["netracells"]).toBe(1);

    // Sunday 21:00 BRT = next Monday 00:00 UTC -> weekly also resets
    const nextMondayBrt = new Date("2026-12-20T21:00:00.000-03:00");
    useWeeklyActivitiesStore.getState().syncResets(nextMondayBrt);

    expect(useWeeklyActivitiesStore.getState().weekKey).toBe("2026-12-21");
    expect(useWeeklyActivitiesStore.getState().weeklyProgress).toEqual({});
  });

  it("supports hiding default items, reordering, and adding/removing custom items", () => {
    const store = useWeeklyActivitiesStore.getState();

    store.toggleHiddenItem("clem");
    expect(useWeeklyActivitiesStore.getState().hiddenIds).toContain("clem");
    store.toggleHiddenItem("clem");
    expect(useWeeklyActivitiesStore.getState().hiddenIds).not.toContain("clem");

    const beforeOrder = [...useWeeklyActivitiesStore.getState().order.daily];
    store.moveItem("daily", beforeOrder[1], "up");
    expect(useWeeklyActivitiesStore.getState().order.daily[0]).toBe(
      beforeOrder[1],
    );

    const created = store.addCustomItem({
      period: "daily",
      title: "Void Cascade Farm",
      location: "Zariman",
      kind: "counter",
      target: 4,
    });
    expect(created).not.toBeNull();
    expect(created?.target).toBe(4);
    expect(useWeeklyActivitiesStore.getState().customItems).toHaveLength(1);

    useWeeklyActivitiesStore
      .getState()
      .incrementActivity(created!.id, mondayNoon);
    expect(
      useWeeklyActivitiesStore.getState().dailyProgress[created!.id],
    ).toBe(1);

    useWeeklyActivitiesStore.getState().removeCustomItem(created!.id);
    expect(useWeeklyActivitiesStore.getState().customItems).toHaveLength(0);
    expect(
      useWeeklyActivitiesStore.getState().dailyProgress[created!.id],
    ).toBeUndefined();
  });

  it("exports and imports checklist state with Zod validation", () => {
    const store = useWeeklyActivitiesStore.getState();
    store.toggleHiddenItem("maroo");
    store.addCustomItem({
      period: "weekly",
      title: "Eidolon Tri-Cap",
      kind: "counter",
      target: 3,
    });
    store.incrementActivity("netracells", mondayNoon);

    const exported = serializeChecklist(useWeeklyActivitiesStore.getState());
    const parsed = parseImportedChecklist(exported, mondayNoon);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.hiddenIds).toContain("maroo");
      expect(parsed.data.weeklyProgress["netracells"]).toBe(1);
      expect(parsed.data.customItems[0]?.title).toBe("Eidolon Tri-Cap");
      expect(parsed.data.customItems[0]?.target).toBe(3);
    }

    // Rejects malformed JSON or invalid schema
    expect(parseImportedChecklist("{bad json", mondayNoon).ok).toBe(false);
    expect(
      parseImportedChecklist(
        JSON.stringify({ schemaVersion: 2, checklist: { dayKey: 123 } }),
        mondayNoon,
      ).ok,
    ).toBe(false);
  });
});
