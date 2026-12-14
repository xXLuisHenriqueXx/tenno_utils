import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  DAILY_ACTIVITIES,
  DEFAULT_CHECKLIST_ITEMS,
  WEEKLY_ACTIVITIES,
} from "@/static/data/weekly-activities.data";
import type {
  ChecklistDataState,
  ChecklistItem,
  ChecklistPeriod,
  ChecklistStore,
} from "@/types/weeklyActivities.types";
import { getUtcDayKey, getUtcWeekKey } from "@/utils/utcResets";

export const CHECKLIST_STORAGE_KEY = "warframe-weekly-activities";
export const CHECKLIST_SCHEMA_VERSION = 2;

const ChecklistPeriodSchema = z.enum(["daily", "weekly"]);
const ChecklistKindSchema = z.enum(["boolean", "counter"]);

export const CustomChecklistItemSchema = z.object({
  id: z.string().min(1).max(80),
  period: ChecklistPeriodSchema,
  kind: ChecklistKindSchema,
  title: z.string().trim().min(1).max(100),
  description: z.string().max(240).optional(),
  location: z.string().max(100).optional(),
  target: z.number().int().min(1).max(999),
  isCustom: z.literal(true).optional(),
});

export const ChecklistDataSchema = z.object({
  dayKey: z.string().min(1),
  weekKey: z.string().min(1),
  dailyProgress: z.record(z.string(), z.number().int().min(0)),
  weeklyProgress: z.record(z.string(), z.number().int().min(0)),
  hiddenIds: z.array(z.string()),
  customItems: z.array(CustomChecklistItemSchema),
  order: z.object({
    daily: z.array(z.string()),
    weekly: z.array(z.string()),
  }),
});

export const ChecklistExportSchema = z.object({
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string().optional(),
  checklist: ChecklistDataSchema,
});

function getDefaultOrder(period: ChecklistPeriod): string[] {
  return (period === "daily" ? DAILY_ACTIVITIES : WEEKLY_ACTIVITIES).map(
    (item) => item.id,
  );
}

export function createDefaultChecklistState(
  now: Date | number = Date.now(),
): ChecklistDataState {
  return {
    dayKey: getUtcDayKey(now),
    weekKey: getUtcWeekKey(now),
    dailyProgress: {},
    weeklyProgress: {},
    hiddenIds: [],
    customItems: [],
    order: {
      daily: getDefaultOrder("daily"),
      weekly: getDefaultOrder("weekly"),
    },
  };
}

export function getAllChecklistItems(
  customItems: ChecklistItem[],
): ChecklistItem[] {
  const defaultIds = new Set(DEFAULT_CHECKLIST_ITEMS.map((item) => item.id));
  const safeCustom = customItems
    .filter((item) => !defaultIds.has(item.id))
    .map((item) => ({ ...item, isCustom: true as const }));
  return [...DEFAULT_CHECKLIST_ITEMS, ...safeCustom];
}

export function getItemById(
  customItems: ChecklistItem[],
  id: string,
): ChecklistItem | undefined {
  return getAllChecklistItems(customItems).find((item) => item.id === id);
}

function normalizePeriodOrder(
  period: ChecklistPeriod,
  rawOrder: string[],
  customItems: ChecklistItem[],
): string[] {
  const validItems = getAllChecklistItems(customItems).filter(
    (item) => item.period === period,
  );
  const validIds = new Set(validItems.map((item) => item.id));
  const seen = new Set<string>();
  const result: string[] = [];

  for (const id of rawOrder) {
    if (validIds.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }

  for (const item of validItems) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item.id);
    }
  }

  return result;
}

function clampProgressRecord(
  record: Record<string, number>,
  period: ChecklistPeriod,
  customItems: ChecklistItem[],
): Record<string, number> {
  const itemsById = new Map(
    getAllChecklistItems(customItems)
      .filter((item) => item.period === period)
      .map((item) => [item.id, item]),
  );

  const cleaned: Record<string, number> = {};
  for (const [id, rawVal] of Object.entries(record)) {
    const item = itemsById.get(id);
    if (!item || typeof rawVal !== "number" || !Number.isFinite(rawVal)) {
      continue;
    }
    const clamped = Math.max(0, Math.min(item.target, Math.floor(rawVal)));
    if (clamped > 0) {
      cleaned[id] = clamped;
    }
  }
  return cleaned;
}

function normalizeChecklistData(
  data: ChecklistDataState,
  now: Date | number = Date.now(),
): ChecklistDataState {
  const currentDayKey = getUtcDayKey(now);
  const currentWeekKey = getUtcWeekKey(now);

  const defaultIds = new Set(DEFAULT_CHECKLIST_ITEMS.map((i) => i.id));
  const seenCustomIds = new Set<string>();
  const cleanCustom: ChecklistItem[] = [];
  for (const item of data.customItems) {
    if (defaultIds.has(item.id) || seenCustomIds.has(item.id)) continue;
    seenCustomIds.add(item.id);
    const kind = item.target > 1 ? "counter" : item.kind;
    const target = kind === "counter" ? Math.max(2, item.target) : 1;
    cleanCustom.push({
      ...item,
      kind,
      target,
      isCustom: true,
    });
  }

  const allValidIds = new Set(
    getAllChecklistItems(cleanCustom).map((item) => item.id),
  );
  const hiddenIds = [
    ...new Set(data.hiddenIds.filter((id) => allValidIds.has(id))),
  ];

  const dailyProgress =
    data.dayKey === currentDayKey
      ? clampProgressRecord(data.dailyProgress, "daily", cleanCustom)
      : {};

  const weeklyProgress =
    data.weekKey === currentWeekKey
      ? clampProgressRecord(data.weeklyProgress, "weekly", cleanCustom)
      : {};

  return {
    dayKey: currentDayKey,
    weekKey: currentWeekKey,
    dailyProgress,
    weeklyProgress,
    hiddenIds,
    customItems: cleanCustom,
    order: {
      daily: normalizePeriodOrder("daily", data.order.daily, cleanCustom),
      weekly: normalizePeriodOrder("weekly", data.order.weekly, cleanCustom),
    },
  };
}

/**
 * Safely migrates persisted checklist data from legacy v0/v1 (`completedIds`)
 * or partial v2 shapes into the validated v2 ChecklistDataState.
 */
export function migrateChecklistState(
  raw: unknown,
  _fromVersion?: number,
  now: Date | number = Date.now(),
): ChecklistDataState {
  const defaults = createDefaultChecklistState(now);
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  const obj = raw as Record<string, unknown>;

  // Legacy v0/v1 format: { weekKey, completedIds: string[] }
  if (Array.isArray(obj.completedIds) && !obj.weeklyProgress) {
    const legacyWeekKey =
      typeof obj.weekKey === "string" ? obj.weekKey : defaults.weekKey;
    const weeklyById = new Map(WEEKLY_ACTIVITIES.map((item) => [item.id, item]));
    const weeklyProgress: Record<string, number> = {};

    for (const id of obj.completedIds) {
      if (typeof id !== "string") continue;
      const item = weeklyById.get(id);
      if (item) {
        weeklyProgress[id] = item.target;
      }
    }

    return normalizeChecklistData(
      {
        ...defaults,
        weekKey: legacyWeekKey,
        weeklyProgress,
      },
      now,
    );
  }

  const candidate: ChecklistDataState = {
    dayKey: typeof obj.dayKey === "string" ? obj.dayKey : defaults.dayKey,
    weekKey: typeof obj.weekKey === "string" ? obj.weekKey : defaults.weekKey,
    dailyProgress:
      obj.dailyProgress && typeof obj.dailyProgress === "object"
        ? (obj.dailyProgress as Record<string, number>)
        : {},
    weeklyProgress:
      obj.weeklyProgress && typeof obj.weeklyProgress === "object"
        ? (obj.weeklyProgress as Record<string, number>)
        : {},
    hiddenIds: Array.isArray(obj.hiddenIds)
      ? obj.hiddenIds.filter((v): v is string => typeof v === "string")
      : [],
    customItems: Array.isArray(obj.customItems)
      ? obj.customItems.flatMap((entry) => {
          const parsed = CustomChecklistItemSchema.safeParse(entry);
          return parsed.success
            ? [{ ...parsed.data, isCustom: true as const }]
            : [];
        })
      : [],
    order: {
      daily:
        obj.order &&
        typeof obj.order === "object" &&
        Array.isArray((obj.order as Record<string, unknown>).daily)
          ? ((obj.order as Record<string, unknown>).daily as unknown[]).filter(
              (v): v is string => typeof v === "string",
            )
          : defaults.order.daily,
      weekly:
        obj.order &&
        typeof obj.order === "object" &&
        Array.isArray((obj.order as Record<string, unknown>).weekly)
          ? ((obj.order as Record<string, unknown>).weekly as unknown[]).filter(
              (v): v is string => typeof v === "string",
            )
          : defaults.order.weekly,
    },
  };

  return normalizeChecklistData(candidate, now);
}

export function serializeChecklist(state: ChecklistDataState): string {
  return JSON.stringify(
    {
      schemaVersion: CHECKLIST_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      checklist: {
        dayKey: state.dayKey,
        weekKey: state.weekKey,
        dailyProgress: state.dailyProgress,
        weeklyProgress: state.weeklyProgress,
        hiddenIds: state.hiddenIds,
        customItems: state.customItems,
        order: state.order,
      },
    },
    null,
    2,
  );
}

export function parseImportedChecklist(
  json: string,
  now: Date | number = Date.now(),
): { ok: true; data: ChecklistDataState } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid JSON",
    };
  }

  const envelopeResult = ChecklistExportSchema.safeParse(raw);
  if (envelopeResult.success) {
    return {
      ok: true,
      data: normalizeChecklistData(
        {
          ...envelopeResult.data.checklist,
          customItems: envelopeResult.data.checklist.customItems.map((i) => ({
            ...i,
            isCustom: true,
          })),
        },
        now,
      ),
    };
  }

  // Also accept direct ChecklistDataSchema payloads without envelope
  const directResult = ChecklistDataSchema.safeParse(raw);
  if (directResult.success) {
    return {
      ok: true,
      data: normalizeChecklistData(
        {
          ...directResult.data,
          customItems: directResult.data.customItems.map((i) => ({
            ...i,
            isCustom: true,
          })),
        },
        now,
      ),
    };
  }

  const firstIssue = envelopeResult.error.issues.at(0);
  return {
    ok: false,
    error: firstIssue
      ? `${firstIssue.path.join(".") || "root"}: ${firstIssue.message}`
      : "Invalid checklist configuration",
  };
}

function extractChecklistData(state: ChecklistStore): ChecklistDataState {
  return {
    dayKey: state.dayKey,
    weekKey: state.weekKey,
    dailyProgress: state.dailyProgress,
    weeklyProgress: state.weeklyProgress,
    hiddenIds: state.hiddenIds,
    customItems: state.customItems,
    order: state.order,
  };
}

function syncPeriodState(
  state: ChecklistDataState,
  now: Date | number = Date.now(),
): Pick<
  ChecklistDataState,
  "dayKey" | "weekKey" | "dailyProgress" | "weeklyProgress"
> {
  const currentDayKey = getUtcDayKey(now);
  const currentWeekKey = getUtcWeekKey(now);

  return {
    dayKey: currentDayKey,
    weekKey: currentWeekKey,
    dailyProgress:
      state.dayKey === currentDayKey ? state.dailyProgress : {},
    weeklyProgress:
      state.weekKey === currentWeekKey ? state.weeklyProgress : {},
  };
}

function createCustomId(title: string, existingIds: Set<string>): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const base = `custom-${slug || "task"}`;
  let candidate = base;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export const useWeeklyActivitiesStore = create<ChecklistStore>()(
  persist(
    (set, get) => ({
      ...createDefaultChecklistState(),

      syncResets: (now = Date.now()) => {
        const currentDayKey = getUtcDayKey(now);
        const currentWeekKey = getUtcWeekKey(now);

        set((state) => {
          if (
            state.dayKey === currentDayKey &&
            state.weekKey === currentWeekKey
          ) {
            return state;
          }

          return {
            dayKey: currentDayKey,
            weekKey: currentWeekKey,
            dailyProgress:
              state.dayKey === currentDayKey ? state.dailyProgress : {},
            weeklyProgress:
              state.weekKey === currentWeekKey ? state.weeklyProgress : {},
          };
        });
      },

      syncWeek: (now = Date.now()) => {
        get().syncResets(now);
      },

      toggleActivity: (id, now = Date.now()) => {
        set((state) => {
          const item = getItemById(state.customItems, id);
          if (!item) return state;

          const synced = syncPeriodState(state, now);
          const progressKey =
            item.period === "daily" ? "dailyProgress" : "weeklyProgress";
          const map = synced[progressKey];
          const current = map[id] ?? 0;
          const nextValue = current >= item.target ? 0 : item.target;

          const nextMap = { ...map };
          if (nextValue === 0) {
            delete nextMap[id];
          } else {
            nextMap[id] = nextValue;
          }

          return {
            ...synced,
            [progressKey]: nextMap,
          };
        });
      },

      incrementActivity: (id, now = Date.now()) => {
        set((state) => {
          const item = getItemById(state.customItems, id);
          if (!item) return state;

          const synced = syncPeriodState(state, now);
          const progressKey =
            item.period === "daily" ? "dailyProgress" : "weeklyProgress";
          const map = synced[progressKey];
          const current = map[id] ?? 0;
          const nextValue = Math.min(item.target, current + 1);
          if (nextValue === current) return synced;

          return {
            ...synced,
            [progressKey]: { ...map, [id]: nextValue },
          };
        });
      },

      decrementActivity: (id, now = Date.now()) => {
        set((state) => {
          const item = getItemById(state.customItems, id);
          if (!item) return state;

          const synced = syncPeriodState(state, now);
          const progressKey =
            item.period === "daily" ? "dailyProgress" : "weeklyProgress";
          const map = synced[progressKey];
          const current = map[id] ?? 0;
          const nextValue = Math.max(0, current - 1);
          if (nextValue === current) return synced;

          const nextMap = { ...map };
          if (nextValue === 0) {
            delete nextMap[id];
          } else {
            nextMap[id] = nextValue;
          }

          return {
            ...synced,
            [progressKey]: nextMap,
          };
        });
      },

      setActivityProgress: (id, value, now = Date.now()) => {
        set((state) => {
          const item = getItemById(state.customItems, id);
          if (!item) return state;

          const synced = syncPeriodState(state, now);
          const progressKey =
            item.period === "daily" ? "dailyProgress" : "weeklyProgress";
          const map = synced[progressKey];
          const clamped = Math.max(
            0,
            Math.min(item.target, Math.floor(Number.isFinite(value) ? value : 0)),
          );

          const nextMap = { ...map };
          if (clamped === 0) {
            delete nextMap[id];
          } else {
            nextMap[id] = clamped;
          }

          return {
            ...synced,
            [progressKey]: nextMap,
          };
        });
      },

      resetPeriodProgress: (period, now = Date.now()) => {
        set((state) => {
          const synced = syncPeriodState(state, now);
          if (period === "daily") {
            return { ...synced, dailyProgress: {} };
          }
          return { ...synced, weeklyProgress: {} };
        });
      },

      toggleHiddenItem: (id) => {
        set((state) => {
          const exists = state.hiddenIds.includes(id);
          return {
            hiddenIds: exists
              ? state.hiddenIds.filter((item) => item !== id)
              : [...state.hiddenIds, id],
          };
        });
      },

      moveItem: (period, id, direction) => {
        set((state) => {
          const list = normalizePeriodOrder(
            period,
            state.order[period],
            state.customItems,
          );
          const index = list.indexOf(id);
          if (index === -1) return state;
          const targetIndex = direction === "up" ? index - 1 : index + 1;
          if (targetIndex < 0 || targetIndex >= list.length) return state;

          const next = [...list];
          const [moved] = next.splice(index, 1);
          next.splice(targetIndex, 0, moved);

          return {
            order: {
              ...state.order,
              [period]: next,
            },
          };
        });
      },

      addCustomItem: (input) => {
        const trimmedTitle = input.title.trim();
        if (!trimmedTitle) return null;

        const state = get();
        const existingIds = new Set(
          getAllChecklistItems(state.customItems).map((item) => item.id),
        );
        const id = createCustomId(trimmedTitle, existingIds);
        const target =
          input.kind === "counter"
            ? Math.max(2, Math.min(999, Math.floor(input.target ?? 3)))
            : 1;

        const newItem: ChecklistItem = {
          id,
          period: input.period,
          kind: input.kind,
          title: trimmedTitle,
          description: input.description?.trim() || undefined,
          location: input.location?.trim() || undefined,
          target,
          isCustom: true,
        };

        const validated = CustomChecklistItemSchema.safeParse(newItem);
        if (!validated.success) return null;

        set((prev) => ({
          customItems: [...prev.customItems, newItem],
          order: {
            ...prev.order,
            [input.period]: [
              ...normalizePeriodOrder(
                input.period,
                prev.order[input.period],
                prev.customItems,
              ),
              newItem.id,
            ],
          },
        }));

        return newItem;
      },

      removeCustomItem: (id) => {
        set((state) => {
          const target = state.customItems.find((item) => item.id === id);
          if (!target) return state;

          const nextDaily = { ...state.dailyProgress };
          const nextWeekly = { ...state.weeklyProgress };
          delete nextDaily[id];
          delete nextWeekly[id];

          return {
            customItems: state.customItems.filter((item) => item.id !== id),
            hiddenIds: state.hiddenIds.filter((hid) => hid !== id),
            dailyProgress: nextDaily,
            weeklyProgress: nextWeekly,
            order: {
              daily: state.order.daily.filter((oid) => oid !== id),
              weekly: state.order.weekly.filter((oid) => oid !== id),
            },
          };
        });
      },

      exportChecklistJson: () =>
        serializeChecklist(extractChecklistData(get())),

      importChecklistJson: (json) => {
        const result = parseImportedChecklist(json);
        if (!result.ok) return result;
        set(result.data);
        return { ok: true };
      },
    }),
    {
      name: CHECKLIST_STORAGE_KEY,
      version: CHECKLIST_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState, version) =>
        migrateChecklistState(persistedState, version),
      partialize: (state) => extractChecklistData(state),
    },
  ),
);
