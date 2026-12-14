import { useEffect, useMemo } from "react";

import {
  getAllChecklistItems,
  useWeeklyActivitiesStore,
} from "@/stores/weeklyActivities.store";
import type {
  ChecklistItem,
  ChecklistPeriod,
} from "@/types/weeklyActivities.types";

export interface ResolvedChecklistEntry {
  item: ChecklistItem;
  current: number;
  target: number;
  isCompleted: boolean;
  isHidden: boolean;
  percent: number;
}

export interface PeriodChecklistSummary {
  allEntries: ResolvedChecklistEntry[];
  visibleEntries: ResolvedChecklistEntry[];
  completedCount: number;
  totalCount: number;
  completionPercentage: number;
}

function buildPeriodSummary(
  period: ChecklistPeriod,
  allItems: ChecklistItem[],
  orderIds: string[],
  progressMap: Record<string, number>,
  hiddenSet: Set<string>,
): PeriodChecklistSummary {
  const periodItems = allItems.filter((item) => item.period === period);
  const byId = new Map(periodItems.map((item) => [item.id, item]));
  const ordered: ChecklistItem[] = [];
  const seen = new Set<string>();

  for (const id of orderIds) {
    const item = byId.get(id);
    if (item && !seen.has(id)) {
      seen.add(id);
      ordered.push(item);
    }
  }
  for (const item of periodItems) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      ordered.push(item);
    }
  }

  const allEntries: ResolvedChecklistEntry[] = ordered.map((item) => {
    const raw = progressMap[item.id] ?? 0;
    const current = Math.max(0, Math.min(item.target, raw));
    const isCompleted = current >= item.target;
    const percent =
      item.target > 0 ? Math.round((current / item.target) * 100) : 0;
    return {
      item,
      current,
      target: item.target,
      isCompleted,
      isHidden: hiddenSet.has(item.id),
      percent,
    };
  });

  const visibleEntries = allEntries.filter((entry) => !entry.isHidden);
  const completedCount = visibleEntries.filter(
    (entry) => entry.isCompleted,
  ).length;
  const totalCount = visibleEntries.length;

  // Fractional overall progress across visible items
  const fractionalSum = visibleEntries.reduce(
    (acc, entry) => acc + (entry.target > 0 ? entry.current / entry.target : 0),
    0,
  );
  const completionPercentage =
    totalCount > 0 ? Math.round((fractionalSum / totalCount) * 100) : 0;

  return {
    allEntries,
    visibleEntries,
    completedCount,
    totalCount,
    completionPercentage,
  };
}

export function useWeeklyActivities() {
  const dailyProgress = useWeeklyActivitiesStore((s) => s.dailyProgress);
  const weeklyProgress = useWeeklyActivitiesStore((s) => s.weeklyProgress);
  const hiddenIds = useWeeklyActivitiesStore((s) => s.hiddenIds);
  const customItems = useWeeklyActivitiesStore((s) => s.customItems);
  const order = useWeeklyActivitiesStore((s) => s.order);

  const syncResets = useWeeklyActivitiesStore((s) => s.syncResets);
  const toggleActivity = useWeeklyActivitiesStore((s) => s.toggleActivity);
  const incrementActivity = useWeeklyActivitiesStore(
    (s) => s.incrementActivity,
  );
  const decrementActivity = useWeeklyActivitiesStore(
    (s) => s.decrementActivity,
  );
  const resetPeriodProgress = useWeeklyActivitiesStore(
    (s) => s.resetPeriodProgress,
  );
  const toggleHiddenItem = useWeeklyActivitiesStore((s) => s.toggleHiddenItem);
  const moveItem = useWeeklyActivitiesStore((s) => s.moveItem);
  const addCustomItem = useWeeklyActivitiesStore((s) => s.addCustomItem);
  const removeCustomItem = useWeeklyActivitiesStore((s) => s.removeCustomItem);
  const exportChecklistJson = useWeeklyActivitiesStore(
    (s) => s.exportChecklistJson,
  );
  const importChecklistJson = useWeeklyActivitiesStore(
    (s) => s.importChecklistJson,
  );

  useEffect(() => {
    syncResets();

    const handleFocus = () => syncResets();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncResets();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const interval = window.setInterval(() => syncResets(), 30_000);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.clearInterval(interval);
    };
  }, [syncResets]);

  const { daily, weekly } = useMemo(() => {
    const allItems = getAllChecklistItems(customItems);
    const hiddenSet = new Set(hiddenIds);
    return {
      daily: buildPeriodSummary(
        "daily",
        allItems,
        order.daily,
        dailyProgress,
        hiddenSet,
      ),
      weekly: buildPeriodSummary(
        "weekly",
        allItems,
        order.weekly,
        weeklyProgress,
        hiddenSet,
      ),
    };
  }, [customItems, hiddenIds, order, dailyProgress, weeklyProgress]);

  return {
    daily,
    weekly,
    toggleActivity,
    incrementActivity,
    decrementActivity,
    resetPeriodProgress,
    toggleHiddenItem,
    moveItem,
    addCustomItem,
    removeCustomItem,
    exportChecklistJson,
    importChecklistJson,
  };
}
