import { resolveFactionIcon } from "@/lib/icons";

export function getFactionIcon(faction: string): string | undefined {
  return resolveFactionIcon(faction);
}
