import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ANTIVIRUS_MOD_IDS, REQUIEM_MOD_IDS } from "@/data/adversaries";
import type { AntivirusModId, RequiemModId } from "@/data/adversaries";

export const SESSION_TOOLS_STORAGE_KEY = "tenno_utils_session_tools_v1";
export const SESSION_TOOLS_SCHEMA_VERSION = 1;

export type FoundryPresetId =
  | "forma"
  | "weapon12"
  | "weapon24"
  | "warframe"
  | "custom";

export const FOUNDRY_PRESETS: Record<
  Exclude<FoundryPresetId, "custom">,
  { namePt: string; nameEn: string; hours: number }
> = {
  forma: { namePt: "Forma", nameEn: "Forma", hours: 23 },
  weapon12: { namePt: "Arma (12h)", nameEn: "Weapon (12h)", hours: 12 },
  weapon24: { namePt: "Arma (24h)", nameEn: "Weapon (24h)", hours: 24 },
  warframe: { namePt: "Warframe", nameEn: "Warframe", hours: 72 },
};

const HOUR_MS = 3_600_000;

export const FoundryItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(100),
  preset: z
    .enum(["forma", "weapon12", "weapon24", "warframe", "custom"])
    .catch("custom"),
  startedAt: z.number().int().min(0),
  endsAt: z.number().int().min(0),
  notified: z.boolean().catch(false),
});

const RequiemModSchema = z.enum(
  REQUIEM_MOD_IDS as [RequiemModId, ...RequiemModId[]],
);
const AntivirusModSchema = z.enum(
  ANTIVIRUS_MOD_IDS as [AntivirusModId, ...AntivirusModId[]],
);

export const RequiemSlotEntrySchema = z.object({
  mod: RequiemModSchema,
  result: z.enum(["correct", "wrong"]),
});

export const RequiemAttemptSchema = z.object({
  id: z.string().min(1).max(80),
  slots: z.tuple([
    RequiemSlotEntrySchema.nullable(),
    RequiemSlotEntrySchema.nullable(),
    RequiemSlotEntrySchema.nullable(),
  ]),
});

export const AdversaryStateSchema = z.object({
  type: z.enum(["lich", "sister", "coda"]).catch("lich"),
  knownMods: z.array(RequiemModSchema).catch([]),
  attempts: z.array(RequiemAttemptSchema).catch([]),
  discardedAntivirus: z.array(AntivirusModSchema).catch([]),
  correctAntivirus: AntivirusModSchema.nullable().catch(null),
  disinfectionPercent: z.number().int().min(0).max(100).catch(0),
});

export const SessionToolsDataSchema = z.object({
  foundryItems: z.array(FoundryItemSchema).catch([]),
  adversary: AdversaryStateSchema.catch({
    type: "lich",
    knownMods: [],
    attempts: [],
    discardedAntivirus: [],
    correctAntivirus: null,
    disinfectionPercent: 0,
  }),
});

export type FoundryItem = z.infer<typeof FoundryItemSchema>;
export type RequiemSlotEntry = z.infer<typeof RequiemSlotEntrySchema>;
export type RequiemAttempt = z.infer<typeof RequiemAttemptSchema>;
export type AdversaryType = "lich" | "sister" | "coda";
export type AdversaryState = z.infer<typeof AdversaryStateSchema>;
export type SessionToolsData = z.infer<typeof SessionToolsDataSchema>;

export interface RequiemSlotAnalysis {
  slotIndex: 0 | 1 | 2;
  confirmedMod: RequiemModId | null;
  wrongMods: RequiemModId[];
  candidateMods: RequiemModId[];
  deducedMod: RequiemModId | null;
}

/**
 * Pure deduction helper for Kuva Lich / Sister of Parvos Requiem slots.
 * Eliminates mods proven wrong in a slot or already confirmed in another slot,
 * highlighting obvious candidates from the 3 known Requiem mods.
 */
export function analyzeRequiemSlots(
  knownMods: RequiemModId[],
  attempts: RequiemAttempt[],
): [RequiemSlotAnalysis, RequiemSlotAnalysis, RequiemSlotAnalysis] {
  const confirmedBySlot: [
    RequiemModId | null,
    RequiemModId | null,
    RequiemModId | null,
  ] = [null, null, null];
  const wrongBySlot: [
    Set<RequiemModId>,
    Set<RequiemModId>,
    Set<RequiemModId>,
  ] = [new Set(), new Set(), new Set()];

  for (const attempt of attempts) {
    for (const idx of [0, 1, 2] as const) {
      const entry = attempt.slots[idx];
      if (!entry) continue;
      if (entry.result === "correct") {
        confirmedBySlot[idx] = entry.mod;
      } else {
        wrongBySlot[idx].add(entry.mod);
      }
    }
  }

  const confirmedElsewhere = (slotIdx: 0 | 1 | 2) =>
    new Set(
      ([0, 1, 2] as const)
        .filter((i) => i !== slotIdx)
        .map((i) => confirmedBySlot[i])
        .filter((m): m is RequiemModId => m !== null && m !== "oull"),
    );

  const nonWildcardKnown = knownMods.filter((m) => m !== "oull");

  const buildSlot = (slotIndex: 0 | 1 | 2): RequiemSlotAnalysis => {
    const confirmedMod = confirmedBySlot[slotIndex];
    const wrongMods = [...wrongBySlot[slotIndex]];
    const takenElsewhere = confirmedElsewhere(slotIndex);

    if (confirmedMod) {
      return {
        slotIndex,
        confirmedMod,
        wrongMods,
        candidateMods: [confirmedMod],
        deducedMod: confirmedMod,
      };
    }

    const candidateMods = nonWildcardKnown.filter(
      (mod) => !wrongBySlot[slotIndex].has(mod) && !takenElsewhere.has(mod),
    );

    // If all 3 Requiem mods are known and only 1 candidate remains for this slot, it is deduced!
    const deducedMod =
      nonWildcardKnown.length === 3 && candidateMods.length === 1
        ? candidateMods[0]
        : null;

    return {
      slotIndex,
      confirmedMod: null,
      wrongMods,
      candidateMods,
      deducedMod,
    };
  };

  return [buildSlot(0), buildSlot(1), buildSlot(2)];
}

export function createDefaultAdversaryState(
  type: AdversaryType = "lich",
): AdversaryState {
  return {
    type,
    knownMods: [],
    attempts: [],
    discardedAntivirus: [],
    correctAntivirus: null,
    disinfectionPercent: 0,
  };
}

export function createDefaultSessionTools(): SessionToolsData {
  return {
    foundryItems: [],
    adversary: createDefaultAdversaryState("lich"),
  };
}

export function normalizeSessionTools(raw: unknown): SessionToolsData {
  const defaults = createDefaultSessionTools();
  if (!raw || typeof raw !== "object") return defaults;
  return SessionToolsDataSchema.parse({
    ...defaults,
    ...(raw as Record<string, unknown>),
  });
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface SessionToolsStore extends SessionToolsData {
  startFoundryPreset: (
    preset: Exclude<FoundryPresetId, "custom">,
    customLabel?: string,
    nowMs?: number,
  ) => FoundryItem;
  startCustomFoundryItem: (
    name: string,
    durationHours: number,
    nowMs?: number,
  ) => FoundryItem | null;
  markFoundryNotified: (id: string) => void;
  collectFoundryItem: (id: string) => void;
  restartForma: (oldId: string, nowMs?: number) => FoundryItem;
  setAdversaryType: (type: AdversaryType) => void;
  toggleKnownRequiem: (mod: RequiemModId) => void;
  addRequiemAttempt: (
    slots: [
      RequiemSlotEntry | null,
      RequiemSlotEntry | null,
      RequiemSlotEntry | null,
    ],
  ) => void;
  removeRequiemAttempt: (attemptId: string) => void;
  cycleAntivirusMod: (mod: AntivirusModId) => void;
  setDisinfectionPercent: (percent: number) => void;
  resetAdversary: (nextType?: AdversaryType) => void;
  replaceSessionTools: (data: SessionToolsData) => void;
  resetSessionTools: () => void;
}

function extractSessionToolsData(state: SessionToolsStore): SessionToolsData {
  return {
    foundryItems: state.foundryItems,
    adversary: state.adversary,
  };
}

export const useSessionToolsStore = create<SessionToolsStore>()(
  persist(
    (set, get) => ({
      ...createDefaultSessionTools(),

      startFoundryPreset: (preset, customLabel, nowMs = Date.now()) => {
        const def = FOUNDRY_PRESETS[preset];
        const item: FoundryItem = {
          id: makeId("foundry"),
          name: customLabel?.trim() || def.nameEn,
          preset,
          startedAt: nowMs,
          endsAt: nowMs + Math.round(def.hours * HOUR_MS),
          notified: false,
        };
        set((state) => ({
          foundryItems: [...state.foundryItems, item].sort(
            (a, b) => a.endsAt - b.endsAt,
          ),
        }));
        return item;
      },

      startCustomFoundryItem: (name, durationHours, nowMs = Date.now()) => {
        const trimmed = name.trim();
        if (!trimmed || !Number.isFinite(durationHours) || durationHours <= 0) {
          return null;
        }
        const safeHours = Math.max(0.05, Math.min(720, durationHours));
        const item: FoundryItem = {
          id: makeId("foundry"),
          name: trimmed,
          preset: "custom",
          startedAt: nowMs,
          endsAt: nowMs + Math.round(safeHours * HOUR_MS),
          notified: false,
        };
        set((state) => ({
          foundryItems: [...state.foundryItems, item].sort(
            (a, b) => a.endsAt - b.endsAt,
          ),
        }));
        return item;
      },

      markFoundryNotified: (id) =>
        set((state) => ({
          foundryItems: state.foundryItems.map((item) =>
            item.id === id ? { ...item, notified: true } : item,
          ),
        })),

      collectFoundryItem: (id) =>
        set((state) => ({
          foundryItems: state.foundryItems.filter((item) => item.id !== id),
        })),

      restartForma: (oldId, nowMs = Date.now()) => {
        get().collectFoundryItem(oldId);
        return get().startFoundryPreset("forma", "Forma", nowMs);
      },

      setAdversaryType: (type) =>
        set((state) => ({
          adversary: { ...state.adversary, type },
        })),

      toggleKnownRequiem: (mod) =>
        set((state) => {
          const exists = state.adversary.knownMods.includes(mod);
          if (exists) {
            return {
              adversary: {
                ...state.adversary,
                knownMods: state.adversary.knownMods.filter((m) => m !== mod),
              },
            };
          }
          // Cap at 3 known mods (excluding Oull wildcard)
          const nonWildcardCount = state.adversary.knownMods.filter(
            (m) => m !== "oull",
          ).length;
          if (mod !== "oull" && nonWildcardCount >= 3) {
            return state;
          }
          return {
            adversary: {
              ...state.adversary,
              knownMods: [...state.adversary.knownMods, mod],
            },
          };
        }),

      addRequiemAttempt: (slots) => {
        if (!slots[0] && !slots[1] && !slots[2]) return;
        const attempt: RequiemAttempt = {
          id: makeId("att"),
          slots,
        };
        set((state) => ({
          adversary: {
            ...state.adversary,
            attempts: [attempt, ...state.adversary.attempts],
          },
        }));
      },

      removeRequiemAttempt: (attemptId) =>
        set((state) => ({
          adversary: {
            ...state.adversary,
            attempts: state.adversary.attempts.filter(
              (a) => a.id !== attemptId,
            ),
          },
        })),

      cycleAntivirusMod: (mod) =>
        set((state) => {
          const { discardedAntivirus, correctAntivirus } = state.adversary;
          const isDiscarded = discardedAntivirus.includes(mod);
          const isCorrect = correctAntivirus === mod;

          // Untested -> Discarded -> Correct -> Untested
          if (!isDiscarded && !isCorrect) {
            return {
              adversary: {
                ...state.adversary,
                discardedAntivirus: [...discardedAntivirus, mod],
              },
            };
          }
          if (isDiscarded) {
            return {
              adversary: {
                ...state.adversary,
                discardedAntivirus: discardedAntivirus.filter((m) => m !== mod),
                correctAntivirus: mod,
              },
            };
          }
          return {
            adversary: {
              ...state.adversary,
              correctAntivirus: null,
            },
          };
        }),

      setDisinfectionPercent: (percent) =>
        set((state) => ({
          adversary: {
            ...state.adversary,
            disinfectionPercent: Math.max(
              0,
              Math.min(100, Math.round(Number.isFinite(percent) ? percent : 0)),
            ),
          },
        })),

      resetAdversary: (nextType) =>
        set((state) => ({
          adversary: createDefaultAdversaryState(
            nextType ?? state.adversary.type,
          ),
        })),

      replaceSessionTools: (data) => set(normalizeSessionTools(data)),

      resetSessionTools: () => set(createDefaultSessionTools()),
    }),
    {
      name: SESSION_TOOLS_STORAGE_KEY,
      version: SESSION_TOOLS_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => normalizeSessionTools(persisted),
      partialize: (state) => extractSessionToolsData(state),
    },
  ),
);
