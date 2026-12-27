import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const WEAPONS_STORAGE_KEY = "tenno_utils_weapons_v1";
export const WEAPONS_SCHEMA_VERSION = 1;

export const WeaponProgressEntrySchema = z.object({
  completed: z.boolean().catch(false),
  ownedParts: z.array(z.string()).catch([]),
});

export const WeaponsDataSchema = z.object({
  progress: z.record(z.string(), WeaponProgressEntrySchema).catch({}),
});

export type WeaponProgressEntry = z.infer<typeof WeaponProgressEntrySchema>;
export interface WeaponsData {
  progress: Partial<Record<string, WeaponProgressEntry>>;
}

export function createDefaultWeaponsState(): WeaponsData {
  return {
    progress: {},
  };
}

export function normalizeWeaponsState(raw: unknown): WeaponsData {
  const defaults = createDefaultWeaponsState();
  if (!raw || typeof raw !== "object") return defaults;

  const parsed = WeaponsDataSchema.parse({
    ...defaults,
    ...(raw as Record<string, unknown>),
  });

  const cleanProgress: Partial<Record<string, WeaponProgressEntry>> = {};
  for (const [weaponId, entry] of Object.entries(parsed.progress)) {
    const key = weaponId.trim();
    if (!key) continue;
    const ownedParts = [
      ...new Set(entry.ownedParts.map((p) => p.trim()).filter(Boolean)),
    ];
    if (entry.completed || ownedParts.length > 0) {
      cleanProgress[key] = {
        completed: entry.completed,
        ownedParts,
      };
    }
  }

  return { progress: cleanProgress };
}

export interface WeaponsStore extends WeaponsData {
  toggleWeaponPart: (
    weaponId: string,
    partId: string,
    allPartIds: string[],
  ) => void;
  toggleWeaponCompleted: (weaponId: string, allPartIds: string[]) => void;
  replaceWeaponsState: (data: WeaponsData) => void;
  resetWeaponsState: () => void;
}

function extractWeaponsData(state: WeaponsStore): WeaponsData {
  return {
    progress: state.progress,
  };
}

export const useWeaponsStore = create<WeaponsStore>()(
  persist(
    (set) => ({
      ...createDefaultWeaponsState(),

      toggleWeaponPart: (weaponId, partId, allPartIds) =>
        set((state) => {
          const current = state.progress[weaponId] ?? {
            completed: false,
            ownedParts: [],
          };
          const exists = current.ownedParts.includes(partId);
          const nextParts = exists
            ? current.ownedParts.filter((p) => p !== partId)
            : [...current.ownedParts, partId];

          const allOwned =
            allPartIds.length > 0 &&
            allPartIds.every((id) => nextParts.includes(id));

          const nextProgress = { ...state.progress };
          if (!allOwned && nextParts.length === 0) {
            delete nextProgress[weaponId];
          } else {
            nextProgress[weaponId] = {
              completed: allOwned,
              ownedParts: nextParts,
            };
          }

          return { progress: nextProgress };
        }),

      toggleWeaponCompleted: (weaponId, allPartIds) =>
        set((state) => {
          const current = state.progress[weaponId];
          const nextCompleted = !(current?.completed ?? false);
          const nextProgress = { ...state.progress };

          if (nextCompleted) {
            nextProgress[weaponId] = {
              completed: true,
              ownedParts: [...new Set(allPartIds)],
            };
          } else {
            delete nextProgress[weaponId];
          }

          return { progress: nextProgress };
        }),

      replaceWeaponsState: (data) => set(normalizeWeaponsState(data)),

      resetWeaponsState: () => set(createDefaultWeaponsState()),
    }),
    {
      name: WEAPONS_STORAGE_KEY,
      version: WEAPONS_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => normalizeWeaponsState(persisted),
      partialize: (state) => extractWeaponsData(state),
    },
  ),
);
