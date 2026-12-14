import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { SupportedLanguage } from "@/lib/api/config";
import { isValidIsoTimestamp } from "@/lib/api/schemas";
import type { WorldState } from "@/lib/api/schemas";
import type { AlertRules } from "@/stores/preferences.store";
import { matchesFissureCriteria } from "@/utils/fissureFilters";
import { playAlertChime } from "@/utils/soundAlert";
import { useNow } from "./useNow";

export interface WatchlistMatch {
  id: string;
  keyword: string;
  source: "baro" | "invasion" | "alert" | "steelPath";
  itemLabel: string;
}

export interface WorldAlertEvent {
  id: string;
  title: string;
  description: string;
}

export function findWatchlistMatches(
  worldState: WorldState | undefined,
  favorites: string[],
): WatchlistMatch[] {
  if (!worldState || favorites.length === 0) return [];

  const matches: WatchlistMatch[] = [];
  const seen = new Set<string>();

  const tryMatch = (
    source: WatchlistMatch["source"],
    itemId: string,
    text: string,
  ) => {
    const lowerText = text.toLowerCase();
    for (const keyword of favorites) {
      const lowerKeyword = keyword.toLowerCase();
      if (lowerKeyword && lowerText.includes(lowerKeyword)) {
        const key = `${source}:${itemId}:${lowerKeyword}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({
            id: key,
            keyword,
            source,
            itemLabel: text,
          });
        }
      }
    }
  };

  if (worldState.voidTrader?.isActive) {
    for (const item of worldState.voidTrader.inventory) {
      const label = item.item ?? item.uniqueName ?? "";
      if (label) {
        tryMatch("baro", item.uniqueName ?? label, label);
      }
    }
  }

  for (const inv of worldState.invasions) {
    if (inv.completed) continue;
    for (const side of [inv.attacker, inv.defender]) {
      const reward = side?.reward;
      if (!reward) continue;
      for (const item of reward.countedItems) {
        tryMatch("invasion", inv.id ?? item.type, item.type);
      }
      for (const item of reward.items) {
        tryMatch("invasion", inv.id ?? item, item);
      }
    }
  }

  for (const alert of worldState.alerts) {
    const reward = alert.reward ?? alert.mission?.reward;
    if (!reward) continue;
    for (const item of reward.countedItems) {
      tryMatch("alert", alert.id ?? item.type, item.type);
    }
    for (const item of reward.items) {
      tryMatch("alert", alert.id ?? item, item);
    }
  }

  if (worldState.steelPath?.currentReward?.name) {
    tryMatch(
      "steelPath",
      worldState.steelPath.currentReward.name,
      worldState.steelPath.currentReward.name,
    );
  }

  return matches;
}

export function evaluateWorldAlertRules(
  worldState: WorldState | undefined,
  rules: AlertRules,
  nowMs: number,
  language: SupportedLanguage,
): WorldAlertEvent[] {
  if (!worldState) return [];
  const events: WorldAlertEvent[] = [];

  // 1. Cetus Night approaching alert
  const leadMinutes = rules.cetusNightLeadMinutes;
  const cetus = worldState.cetusCycle;
  if (
    leadMinutes > 0 &&
    cetus &&
    (cetus.isDay === true || cetus.state?.toLowerCase() === "day") &&
    cetus.expiry &&
    isValidIsoTimestamp(cetus.expiry)
  ) {
    const remainingMs = new Date(cetus.expiry).getTime() - nowMs;
    if (remainingMs > 0 && remainingMs <= leadMinutes * 60_000) {
      const minsLeft = Math.max(1, Math.ceil(remainingMs / 60_000));
      events.push({
        id: `cetus-night:${cetus.expiry}`,
        title:
          language === "pt"
            ? "Noite em Cetus se aproximando"
            : "Cetus Night approaching",
        description:
          language === "pt"
            ? `Faltam ~${minsLeft} min para a Noite nas Planícies de Eidolon.`
            : `~${minsLeft} min until Night in the Plains of Eidolon.`,
      });
    }
  }

  // 2. Custom Void Fissure alert rule
  if (rules.fissureAlert.enabled) {
    const matching = worldState.fissures.filter((fissure) =>
      matchesFissureCriteria(fissure, {
        difficulty: rules.fissureAlert.difficulty,
        includeStorms: false,
        tiers: rules.fissureAlert.tiers,
        missionTypes: rules.fissureAlert.missionTypes,
        fastFarmOnly: false,
        omniaOnly: rules.fissureAlert.omniaOnly,
      }),
    );

    for (const fissure of matching) {
      const fid =
        fissure.id ??
        `${fissure.node ?? "node"}-${fissure.tier ?? "tier"}-${fissure.expiry ?? ""}`;
      const mission =
        fissure.missionType ?? fissure.missionTypeKey ?? "Mission";
      const spSuffix = fissure.isHard ? " (Steel Path)" : "";
      events.push({
        id: `fissure-rule:${fid}`,
        title:
          language === "pt"
            ? `Fissura ativa: ${fissure.tier ?? "Void"}${spSuffix}`
            : `Matching Fissure: ${fissure.tier ?? "Void"}${spSuffix}`,
        description: `${mission} · ${fissure.node ?? fissure.nodeKey ?? ""}`,
      });
    }
  }

  return events;
}

function dispatchNotification(
  event: WorldAlertEvent,
  options: { notificationsEnabled: boolean; soundMuted: boolean },
) {
  toast.info(event.title, {
    description: event.description,
  });

  playAlertChime(options.soundMuted);

  if (
    options.notificationsEnabled &&
    typeof window !== "undefined" &&
    "Notification" in window &&
    Notification.permission === "granted"
  ) {
    try {
      new Notification(event.title, {
        body: event.description,
        tag: event.id,
      });
    } catch {
      // Ignore browser notification errors in restricted contexts
    }
  }
}

export function useWatchlistNotifications(
  worldState: WorldState | undefined,
  favorites: string[],
  notificationsEnabled: boolean,
  language: SupportedLanguage,
  soundMuted = false,
): WatchlistMatch[] {
  const notifiedIdsRef = useRef<Set<string>>(new Set());
  const matches = findWatchlistMatches(worldState, favorites);

  useEffect(() => {
    for (const match of matches) {
      if (notifiedIdsRef.current.has(match.id)) continue;
      notifiedIdsRef.current.add(match.id);

      const sourceLabel =
        language === "pt"
          ? {
              baro: "Baro Ki'Teer",
              invasion: "Invasão",
              alert: "Alerta",
              steelPath: "Percurso de Aço",
            }[match.source]
          : {
              baro: "Baro Ki'Teer",
              invasion: "Invasion",
              alert: "Alert",
              steelPath: "Steel Path",
            }[match.source];

      const title =
        language === "pt"
          ? `Favorito ativo em ${sourceLabel}`
          : `Watchlist match in ${sourceLabel}`;

      dispatchNotification(
        {
          id: match.id,
          title,
          description: match.itemLabel,
        },
        { notificationsEnabled, soundMuted },
      );
    }
  }, [matches, notificationsEnabled, soundMuted, language]);

  return matches;
}

/**
 * Isolated observer component that checks time-sensitive alert rules (like
 * Cetus Night lead-time) on a 5-second clock without re-rendering the main dashboard.
 */
export function WorldAlertRulesObserver({
  worldState,
  alertRules,
  notificationsEnabled,
  soundMuted,
  language,
}: {
  worldState: WorldState | undefined;
  alertRules: AlertRules;
  notificationsEnabled: boolean;
  soundMuted: boolean;
  language: SupportedLanguage;
}) {
  const now = useNow(5000);
  const firedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const events = evaluateWorldAlertRules(
      worldState,
      alertRules,
      now,
      language,
    );
    for (const event of events) {
      if (firedIdsRef.current.has(event.id)) continue;
      firedIdsRef.current.add(event.id);
      dispatchNotification(event, { notificationsEnabled, soundMuted });
    }
  }, [worldState, alertRules, now, notificationsEnabled, soundMuted, language]);

  return null;
}
