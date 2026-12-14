export type ChecklistPeriod = "daily" | "weekly";
export type ChecklistKind = "boolean" | "counter";

export interface ChecklistItem {
  id: string;
  period: ChecklistPeriod;
  kind: ChecklistKind;
  title: string;
  description?: string;
  location?: string;
  target: number;
  isCustom?: boolean;
}

/** @deprecated Use ChecklistItem instead. Kept for compatibility. */
export type WeeklyActivity = ChecklistItem;

export interface ChecklistDataState {
  dayKey: string;
  weekKey: string;
  dailyProgress: Record<string, number>;
  weeklyProgress: Record<string, number>;
  hiddenIds: string[];
  customItems: ChecklistItem[];
  order: Record<ChecklistPeriod, string[]>;
}

export interface AddCustomChecklistItemInput {
  period: ChecklistPeriod;
  title: string;
  description?: string;
  location?: string;
  kind: ChecklistKind;
  target?: number;
}

export interface ChecklistStore extends ChecklistDataState {
  syncResets: (now?: Date | number) => void;
  /** Backwards-compatible alias for syncResets */
  syncWeek: (now?: Date | number) => void;
  toggleActivity: (id: string, now?: Date | number) => void;
  incrementActivity: (id: string, now?: Date | number) => void;
  decrementActivity: (id: string, now?: Date | number) => void;
  setActivityProgress: (id: string, value: number, now?: Date | number) => void;
  resetPeriodProgress: (period: ChecklistPeriod, now?: Date | number) => void;
  toggleHiddenItem: (id: string) => void;
  moveItem: (
    period: ChecklistPeriod,
    id: string,
    direction: "up" | "down",
  ) => void;
  addCustomItem: (input: AddCustomChecklistItemInput) => ChecklistItem | null;
  removeCustomItem: (id: string) => void;
  exportChecklistJson: () => string;
  importChecklistJson: (
    json: string,
  ) => { ok: true } | { ok: false; error: string };
}

/** @deprecated Use ChecklistStore instead. */
export type WeeklyActivitiesStore = ChecklistStore;
