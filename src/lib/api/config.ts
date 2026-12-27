export const SUPPORTED_LANGUAGES = ["pt", "en"] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const WORLD_STATE_FIELDS = [
  "alerts",
  "arbitration",
  "archimedeas",
  "archonHunt",
  "cambionCycle",
  "cetusCycle",
  "constructionProgress",
  "duviriCycle",
  "earthCycle",
  "events",
  "fissures",
  "invasions",
  "nightwave",
  "sortie",
  "steelPath",
  "vallisCycle",
  "vaultTrader",
  "voidTrader",
  "zarimanCycle",
] as const;

export type WorldStateField = (typeof WORLD_STATE_FIELDS)[number];

export const API_CONFIG = {
  baseUrl: "https://api.warframestat.us",
  cdnBaseUrl: "https://cdn.warframestat.us/img",
  platform: "pc",
  defaultPollIntervalMs: 60_000,
  staleTimeMs: 45_000,
  gcTimeMs: 30 * 60_000,
  requestTimeoutMs: 12_000,
  maxRetries: 3,
  cacheKeyPrefix: "tenno_utils_ws_v3",
} as const;

export function detectDefaultLanguage(): SupportedLanguage {
  if (typeof navigator !== "undefined") {
    const lang = navigator.language.toLowerCase();
    if (lang.startsWith("pt")) return "pt";
  }
  return "en";
}
