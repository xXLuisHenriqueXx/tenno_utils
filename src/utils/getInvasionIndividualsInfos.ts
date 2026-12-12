import type { Individual } from "@/types/worldState.types";
import { getFaction } from "./getFaction";
import { getFactionIcon } from "./getFactionIcon";

export function getInvasionIndividualsInfos(individual?: Individual) {
  const faction = getFaction(individual?.faction ?? individual?.factionKey);
  const factionKey = individual?.factionKey ?? faction;
  const icon = getFactionIcon(factionKey);

  const reward = individual?.reward;
  const firstCounted = reward?.countedItems[0];

  let rewardLabel = "No reward";
  if (firstCounted) {
    rewardLabel = `${firstCounted.count} ${firstCounted.type}`;
  } else if (reward && reward.items.length > 0) {
    rewardLabel = reward.items.join(", ");
  } else if (reward?.asString) {
    rewardLabel = reward.asString;
  } else if (reward?.credits && reward.credits > 0) {
    rewardLabel = `${reward.credits.toLocaleString()} Credits`;
  }

  return {
    icon,
    reward: rewardLabel,
    thumbnail: reward?.thumbnail || undefined,
    faction,
    factionKey,
  };
}
