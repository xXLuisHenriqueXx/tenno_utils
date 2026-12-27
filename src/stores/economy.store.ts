import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getUtcWeekKey } from "@/utils/utcResets";

export const ECONOMY_STORAGE_KEY = "tenno_utils_economy_v1";
export const ECONOMY_SCHEMA_VERSION = 1;

export type TradeListingType = "sell" | "buy";

export const TradeListingSchema = z.object({
  id: z.string().min(1).max(80),
  itemName: z.string().trim().min(1).max(120),
  type: z.enum(["sell", "buy"]).catch("sell"),
  targetPlatinum: z.number().int().min(0).max(999_999).catch(0),
  completed: z.boolean().catch(false),
  createdAt: z.string().catch(() => new Date().toISOString()),
});

export const EconomyDataSchema = z.object({
  nightwaveWeekKey: z.string().min(1).catch(() => getUtcWeekKey()),
  completedNightwaveIds: z.array(z.string()).catch([]),
  sessionPlatinum: z.number().int().min(-9_999_999).max(9_999_999).catch(0),
  tradeListings: z.array(TradeListingSchema).catch([]),
});

export type TradeListing = z.infer<typeof TradeListingSchema>;
export type EconomyData = z.infer<typeof EconomyDataSchema>;

export function createDefaultEconomyState(
  now: Date | number = Date.now(),
): EconomyData {
  return {
    nightwaveWeekKey: getUtcWeekKey(now),
    completedNightwaveIds: [],
    sessionPlatinum: 0,
    tradeListings: [],
  };
}

export function normalizeEconomyState(
  raw: unknown,
  now: Date | number = Date.now(),
): EconomyData {
  const defaults = createDefaultEconomyState(now);
  if (!raw || typeof raw !== "object") return defaults;

  const parsed = EconomyDataSchema.parse({
    ...defaults,
    ...(raw as Record<string, unknown>),
  });

  const currentWeekKey = getUtcWeekKey(now);
  return {
    ...parsed,
    nightwaveWeekKey: currentWeekKey,
    completedNightwaveIds:
      parsed.nightwaveWeekKey === currentWeekKey
        ? [...new Set(parsed.completedNightwaveIds)]
        : [],
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface EconomyStore extends EconomyData {
  syncNightwaveWeek: (now?: Date | number) => void;
  toggleNightwaveChallenge: (id: string, now?: Date | number) => void;
  clearNightwaveCompleted: (now?: Date | number) => void;
  adjustSessionPlatinum: (delta: number) => void;
  resetSessionPlatinum: () => void;
  addTradeListing: (input: {
    itemName: string;
    type: TradeListingType;
    targetPlatinum: number;
  }) => TradeListing | null;
  removeTradeListing: (id: string) => void;
  completeTradeListing: (id: string) => void;
  replaceEconomyState: (data: EconomyData) => void;
  resetEconomyState: () => void;
}

function extractEconomyData(state: EconomyStore): EconomyData {
  return {
    nightwaveWeekKey: state.nightwaveWeekKey,
    completedNightwaveIds: state.completedNightwaveIds,
    sessionPlatinum: state.sessionPlatinum,
    tradeListings: state.tradeListings,
  };
}

export const useEconomyStore = create<EconomyStore>()(
  persist(
    (set) => ({
      ...createDefaultEconomyState(),

      syncNightwaveWeek: (now = Date.now()) => {
        const currentWeekKey = getUtcWeekKey(now);
        set((state) => {
          if (state.nightwaveWeekKey === currentWeekKey) return state;
          return {
            nightwaveWeekKey: currentWeekKey,
            completedNightwaveIds: [],
          };
        });
      },

      toggleNightwaveChallenge: (id, now = Date.now()) => {
        const currentWeekKey = getUtcWeekKey(now);
        set((state) => {
          const base =
            state.nightwaveWeekKey === currentWeekKey
              ? state.completedNightwaveIds
              : [];
          const exists = base.includes(id);
          return {
            nightwaveWeekKey: currentWeekKey,
            completedNightwaveIds: exists
              ? base.filter((entry) => entry !== id)
              : [...base, id],
          };
        });
      },

      clearNightwaveCompleted: (now = Date.now()) =>
        set({
          nightwaveWeekKey: getUtcWeekKey(now),
          completedNightwaveIds: [],
        }),

      adjustSessionPlatinum: (delta) =>
        set((state) => ({
          sessionPlatinum:
            state.sessionPlatinum +
            (Number.isFinite(delta) ? Math.round(delta) : 0),
        })),

      resetSessionPlatinum: () => set({ sessionPlatinum: 0 }),

      addTradeListing: (input) => {
        const itemName = input.itemName.trim();
        if (!itemName) return null;
        const price = Math.max(
          0,
          Math.min(
            999_999,
            Math.round(Number.isFinite(input.targetPlatinum) ? input.targetPlatinum : 0),
          ),
        );
        const listing: TradeListing = {
          id: makeId("trade"),
          itemName,
          type: input.type,
          targetPlatinum: price,
          completed: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          tradeListings: [listing, ...state.tradeListings],
        }));
        return listing;
      },

      removeTradeListing: (id) =>
        set((state) => ({
          tradeListings: state.tradeListings.filter((item) => item.id !== id),
        })),

      completeTradeListing: (id) =>
        set((state) => {
          const target = state.tradeListings.find((item) => item.id === id);
          if (!target || target.completed) return state;
          const delta =
            target.type === "sell"
              ? target.targetPlatinum
              : -target.targetPlatinum;
          return {
            sessionPlatinum: state.sessionPlatinum + delta,
            tradeListings: state.tradeListings.map((item) =>
              item.id === id ? { ...item, completed: true } : item,
            ),
          };
        }),

      replaceEconomyState: (data) => set(normalizeEconomyState(data)),

      resetEconomyState: () => set(createDefaultEconomyState()),
    }),
    {
      name: ECONOMY_STORAGE_KEY,
      version: ECONOMY_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => normalizeEconomyState(persisted),
      partialize: (state) => extractEconomyData(state),
    },
  ),
);
