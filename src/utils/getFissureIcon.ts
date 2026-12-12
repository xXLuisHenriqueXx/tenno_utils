import { resolveFissureIcon } from "@/lib/icons";

export function getFissureIcon(tier: string): string | undefined {
  return resolveFissureIcon(tier);
}
