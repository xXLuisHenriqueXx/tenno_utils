import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  MAX_MASTERY_RANK,
  MIN_MASTERY_RANK,
  clampMasteryRank,
} from "@/utils/masteryRank";

const STABLE_ID_RE = /^[a-z0-9][a-z0-9_-]{0,79}$/;

function normalizeWarframeId(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  return STABLE_ID_RE.test(cleaned) ? cleaned : null;
}

export const TENNO_PROFILE_STORAGE_KEY = "tenno_utils_profile_v1";
export const TENNO_PROFILE_SCHEMA_VERSION = 1;

export const WishlistSubItemSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().trim().min(1).max(100),
  kind: z.enum(["checkbox", "counter"]).catch("checkbox"),
  current: z.number().int().min(0).catch(0),
  target: z.number().int().min(1).max(99_999).catch(1),
});

export const WishlistGoalSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  sourceNote: z.string().max(180).optional(),
  pinned: z.boolean().catch(false),
  archived: z.boolean().catch(false),
  createdAt: z.string().catch(() => new Date().toISOString()),
  subItems: z.array(WishlistSubItemSchema).catch([]),
});

export const TennoProfileDataSchema = z.object({
  masteryRank: z
    .number()
    .int()
    .min(MIN_MASTERY_RANK)
    .max(MAX_MASTERY_RANK)
    .catch(16),
  wishlist: z.array(WishlistGoalSchema).catch([]),
  subsumedWarframes: z.array(z.string()).catch([]),
});

export type WishlistSubItem = z.infer<typeof WishlistSubItemSchema>;
export type WishlistGoal = z.infer<typeof WishlistGoalSchema>;
export type TennoProfileData = z.infer<typeof TennoProfileDataSchema>;

export interface AddWishlistGoalInput {
  title: string;
  sourceNote?: string;
  pinned?: boolean;
  subItems?: Array<{
    label: string;
    kind: "checkbox" | "counter";
    target?: number;
  }>;
}

export interface AddWishlistSubItemInput {
  label: string;
  kind: "checkbox" | "counter";
  target?: number;
}

export interface WishlistGoalProgress {
  completedSubItems: number;
  totalSubItems: number;
  percent: number;
  isCompleted: boolean;
}

export function getWishlistGoalProgress(
  goal: WishlistGoal,
): WishlistGoalProgress {
  const total = goal.subItems.length;
  if (total === 0) {
    return {
      completedSubItems: goal.archived ? 1 : 0,
      totalSubItems: 0,
      percent: goal.archived ? 100 : 0,
      isCompleted: goal.archived,
    };
  }

  let completed = 0;
  let fractionalSum = 0;

  for (const sub of goal.subItems) {
    const safeTarget = Math.max(1, sub.target);
    const safeCurrent = Math.max(0, Math.min(safeTarget, sub.current));
    if (safeCurrent >= safeTarget) completed += 1;
    fractionalSum += safeCurrent / safeTarget;
  }

  return {
    completedSubItems: completed,
    totalSubItems: total,
    percent: Math.round((fractionalSum / total) * 100),
    isCompleted: completed === total,
  };
}

export function createDefaultTennoProfile(): TennoProfileData {
  return {
    masteryRank: 16,
    wishlist: [],
    subsumedWarframes: [],
  };
}

export function normalizeTennoProfile(raw: unknown): TennoProfileData {
  const defaults = createDefaultTennoProfile();
  if (!raw || typeof raw !== "object") return defaults;

  const parsed = TennoProfileDataSchema.parse({
    ...defaults,
    ...(raw as Record<string, unknown>),
  });

  const cleanSubsumed = [
    ...new Set(
      parsed.subsumedWarframes
        .map(normalizeWarframeId)
        .filter((id): id is string => id !== null),
    ),
  ];

  const cleanWishlist = parsed.wishlist.map((goal) => ({
    ...goal,
    subItems: goal.subItems.map((sub) => {
      const target =
        sub.kind === "counter" ? Math.max(2, sub.target) : 1;
      return {
        ...sub,
        target,
        current: Math.max(0, Math.min(target, sub.current)),
      };
    }),
  }));

  return {
    masteryRank: clampMasteryRank(parsed.masteryRank),
    wishlist: cleanWishlist,
    subsumedWarframes: cleanSubsumed,
  };
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface TennoProfileStore extends TennoProfileData {
  setMasteryRank: (mr: number) => void;
  addWishlistGoal: (input: AddWishlistGoalInput) => WishlistGoal | null;
  removeWishlistGoal: (goalId: string) => void;
  toggleWishlistPinned: (goalId: string) => void;
  toggleWishlistArchived: (goalId: string) => void;
  addWishlistSubItem: (
    goalId: string,
    input: AddWishlistSubItemInput,
  ) => WishlistSubItem | null;
  removeWishlistSubItem: (goalId: string, subItemId: string) => void;
  toggleWishlistSubItem: (goalId: string, subItemId: string) => void;
  incrementWishlistSubItem: (goalId: string, subItemId: string, step?: number) => void;
  decrementWishlistSubItem: (goalId: string, subItemId: string, step?: number) => void;
  toggleSubsumedWarframe: (warframeId: string) => void;
  replaceTennoProfile: (data: TennoProfileData) => void;
  resetTennoProfile: () => void;
}

function extractTennoProfileData(state: TennoProfileStore): TennoProfileData {
  return {
    masteryRank: state.masteryRank,
    wishlist: state.wishlist,
    subsumedWarframes: state.subsumedWarframes,
  };
}

export const useTennoProfileStore = create<TennoProfileStore>()(
  persist(
    (set) => ({
      ...createDefaultTennoProfile(),

      setMasteryRank: (mr) => set({ masteryRank: clampMasteryRank(mr) }),

      addWishlistGoal: (input) => {
        const title = input.title.trim();
        if (!title) return null;

        const subItems: WishlistSubItem[] = (input.subItems ?? [])
          .filter((s) => s.label.trim().length > 0)
          .map((s) => {
            const kind = s.kind === "counter" ? "counter" : "checkbox";
            const target =
              kind === "counter"
                ? Math.max(2, Math.min(99_999, Math.floor(s.target ?? 5)))
                : 1;
            return {
              id: makeUid("sub"),
              label: s.label.trim(),
              kind,
              current: 0,
              target,
            };
          });

        const goal: WishlistGoal = {
          id: makeUid("goal"),
          title,
          sourceNote: input.sourceNote?.trim() || undefined,
          pinned: Boolean(input.pinned),
          archived: false,
          createdAt: new Date().toISOString(),
          subItems,
        };

        set((state) => ({
          wishlist: [goal, ...state.wishlist],
        }));

        return goal;
      },

      removeWishlistGoal: (goalId) =>
        set((state) => ({
          wishlist: state.wishlist.filter((g) => g.id !== goalId),
        })),

      toggleWishlistPinned: (goalId) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) =>
            g.id === goalId ? { ...g, pinned: !g.pinned } : g,
          ),
        })),

      toggleWishlistArchived: (goalId) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) =>
            g.id === goalId ? { ...g, archived: !g.archived } : g,
          ),
        })),

      addWishlistSubItem: (goalId, input) => {
        const label = input.label.trim();
        if (!label) return null;

        const kind = input.kind === "counter" ? "counter" : "checkbox";
        const target =
          kind === "counter"
            ? Math.max(2, Math.min(99_999, Math.floor(input.target ?? 5)))
            : 1;

        const sub: WishlistSubItem = {
          id: makeUid("sub"),
          label,
          kind,
          current: 0,
          target,
        };

        set((state) => ({
          wishlist: state.wishlist.map((g) =>
            g.id === goalId ? { ...g, subItems: [...g.subItems, sub] } : g,
          ),
        }));

        return sub;
      },

      removeWishlistSubItem: (goalId, subItemId) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  subItems: g.subItems.filter((s) => s.id !== subItemId),
                }
              : g,
          ),
        })),

      toggleWishlistSubItem: (goalId, subItemId) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) => {
            if (g.id !== goalId) return g;
            return {
              ...g,
              subItems: g.subItems.map((s) => {
                if (s.id !== subItemId) return s;
                return {
                  ...s,
                  current: s.current >= s.target ? 0 : s.target,
                };
              }),
            };
          }),
        })),

      incrementWishlistSubItem: (goalId, subItemId, step = 1) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) => {
            if (g.id !== goalId) return g;
            return {
              ...g,
              subItems: g.subItems.map((s) => {
                if (s.id !== subItemId) return s;
                return {
                  ...s,
                  current: Math.min(s.target, s.current + Math.max(1, step)),
                };
              }),
            };
          }),
        })),

      decrementWishlistSubItem: (goalId, subItemId, step = 1) =>
        set((state) => ({
          wishlist: state.wishlist.map((g) => {
            if (g.id !== goalId) return g;
            return {
              ...g,
              subItems: g.subItems.map((s) => {
                if (s.id !== subItemId) return s;
                return {
                  ...s,
                  current: Math.max(0, s.current - Math.max(1, step)),
                };
              }),
            };
          }),
        })),

      toggleSubsumedWarframe: (warframeId) =>
        set((state) => {
          const normalized = normalizeWarframeId(warframeId);
          if (!normalized) return state;
          const exists = state.subsumedWarframes.includes(normalized);
          return {
            subsumedWarframes: exists
              ? state.subsumedWarframes.filter((id) => id !== normalized)
              : [...state.subsumedWarframes, normalized],
          };
        }),

      replaceTennoProfile: (data) => set(normalizeTennoProfile(data)),

      resetTennoProfile: () => set(createDefaultTennoProfile()),
    }),
    {
      name: TENNO_PROFILE_STORAGE_KEY,
      version: TENNO_PROFILE_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => normalizeTennoProfile(persisted),
      partialize: (state) => extractTennoProfileData(state),
    },
  ),
);
