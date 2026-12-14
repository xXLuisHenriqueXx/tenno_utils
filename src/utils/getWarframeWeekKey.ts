import { getUtcWeekKey } from "./utcResets";

export function getWarframeWeekKey(date = new Date()): string {
  return getUtcWeekKey(date);
}
