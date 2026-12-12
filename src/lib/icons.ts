import {
  Bomb,
  Compass,
  Cpu,
  Crosshair,
  EyeOff,
  Flame,
  FlaskConical,
  HeartHandshake,
  Pickaxe,
  Radio,
  RadioTower,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Timer,
  Waves,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { API_CONFIG } from "@/lib/api/config";
import { WARFRAME_ICONS } from "@/static/data/warframe-icons.data";

const FACTION_ICON_LOOKUP: Record<string, string> = Object.fromEntries(
  Object.entries(WARFRAME_ICONS.factions).map(([key, value]) => [
    key.toLowerCase(),
    value,
  ]),
);

const FISSURE_ICON_LOOKUP: Record<string, string> = Object.fromEntries(
  Object.entries(WARFRAME_ICONS.fissures).map(([key, value]) => [
    key.toLowerCase(),
    value,
  ]),
);

export function resolveFactionIcon(faction?: string): string | undefined {
  if (!faction) return undefined;
  const normalized = faction.trim().toLowerCase();
  return FACTION_ICON_LOOKUP[normalized];
}

export function resolveFissureIcon(tier?: string): string | undefined {
  if (!tier) return undefined;
  return FISSURE_ICON_LOOKUP[tier.trim().toLowerCase()];
}

const MISSION_TYPE_ICON_MAP: Record<string, LucideIcon> = {
  extermination: Crosshair,
  exterminate: Crosshair,
  defense: Shield,
  "mobile defense": Cpu,
  "mirror defense": Shield,
  "shrine defense": Shield,
  survival: Timer,
  capture: Zap,
  rescue: HeartHandshake,
  spy: EyeOff,
  sabotage: Bomb,
  "assault": Bomb,
  interception: RadioTower,
  disruption: Flame,
  assassination: Skull,
  alchemy: FlaskConical,
  "void cascade": Waves,
  "void flood": Waves,
  "void armageddon": Flame,
  excavation: Pickaxe,
  hijack: Zap,
  defection: HeartHandshake,
  skirmish: Compass,
  volatile: Bomb,
  orphix: Skull,
};

export function resolveMissionTypeIcon(missionType?: string): LucideIcon {
  if (!missionType) return Swords;
  const normalized = missionType.trim().toLowerCase();
  return MISSION_TYPE_ICON_MAP[normalized] ?? Swords;
}

const REWARD_CDN_SLUGS: Array<{ pattern: RegExp; src: string }> = [
  { pattern: /\briven\b/i, src: WARFRAME_ICONS.currencies.Riven },
  { pattern: /steel essence/i, src: WARFRAME_ICONS.currencies.SteelEssence },
  { pattern: /\bducat/i, src: WARFRAME_ICONS.currencies.Ducats },
  { pattern: /\bcredit/i, src: WARFRAME_ICONS.currencies.Credits },
  { pattern: /umbra forma/i, src: `${API_CONFIG.cdnBaseUrl}/umbra-forma.png` },
  { pattern: /forma/i, src: `${API_CONFIG.cdnBaseUrl}/forma.png` },
  {
    pattern: /orokin catalyst/i,
    src: `${API_CONFIG.cdnBaseUrl}/orokin-catalyst.png`,
  },
  {
    pattern: /orokin reactor/i,
    src: `${API_CONFIG.cdnBaseUrl}/orokin-reactor.png`,
  },
  {
    pattern: /exilus/i,
    src: `${API_CONFIG.cdnBaseUrl}/exilus-warframe-adapter.png`,
  },
  { pattern: /fieldron/i, src: `${API_CONFIG.cdnBaseUrl}/fieldron.png` },
  {
    pattern: /detonite injector/i,
    src: `${API_CONFIG.cdnBaseUrl}/detonite-injector.png`,
  },
  {
    pattern: /mutagen mass/i,
    src: `${API_CONFIG.cdnBaseUrl}/mutagen-mass.png`,
  },
  { pattern: /\bkuva\b/i, src: `${API_CONFIG.cdnBaseUrl}/kuva.png` },
  { pattern: /\bendo\b/i, src: `${API_CONFIG.cdnBaseUrl}/endo.png` },
  {
    pattern: /nitain/i,
    src: `${API_CONFIG.cdnBaseUrl}/nitain-extract.png`,
  },
  {
    pattern: /ayatan/i,
    src: `${API_CONFIG.cdnBaseUrl}/ayatan-anasa-sculpture.png`,
  },
];

export function resolveRewardImage(options: {
  thumbnail?: string;
  name?: string;
}): string | undefined {
  const thumb = options.thumbnail?.trim();
  if (thumb && /^https?:\/\//i.test(thumb)) {
    return thumb;
  }

  if (options.name) {
    for (const entry of REWARD_CDN_SLUGS) {
      if (entry.pattern.test(options.name)) {
        return entry.src;
      }
    }
  }

  return undefined;
}

export const SECTION_FALLBACK_ICONS: Record<string, LucideIcon> = {
  cycles: Compass,
  fissures: Sparkles,
  voidTrader: Sparkles,
  alerts: Flame,
  invasions: Swords,
  sortie: Crosshair,
  archonHunt: Skull,
  arbitration: Shield,
  nightwave: Radio,
  steelPath: Swords,
  archimedeas: FlaskConical,
  events: Flame,
  weeklyActivities: Timer,
};
