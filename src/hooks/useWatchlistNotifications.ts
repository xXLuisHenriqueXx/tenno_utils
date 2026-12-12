import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { WorldState } from "@/lib/api/schemas";
import type { SupportedLanguage } from "@/lib/api/config";

export interface WatchlistMatch {
  id: string;
  keyword: string;
  source: "baro" | "invasion" | "alert" | "steelPath";
  itemLabel: string;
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

export function useWatchlistNotifications(
  worldState: WorldState | undefined,
  favorites: string[],
  notificationsEnabled: boolean,
  language: SupportedLanguage,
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

      toast.info(title, {
        description: match.itemLabel,
      });

      if (
        notificationsEnabled &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification(title, {
            body: match.itemLabel,
            tag: match.id,
          });
        } catch {
          // Ignore browser notification errors in restricted contexts
        }
      }
    }
  }, [matches, notificationsEnabled, language]);

  return matches;
}
