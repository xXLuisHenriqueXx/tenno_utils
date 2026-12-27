import { z } from "zod";

const optionalString = z
  .string()
  .nullish()
  .transform((v) => v ?? undefined)
  .optional();
const optionalNumber = z
  .number()
  .nullish()
  .transform((v) => v ?? undefined)
  .optional();
const optionalBoolean = z
  .boolean()
  .nullish()
  .transform((v) => v ?? undefined)
  .optional();

const TimedEntryBase = {
  id: optionalString,
  activation: optionalString,
  expiry: optionalString,
  startString: optionalString,
  expiryString: optionalString,
  active: optionalBoolean,
  expired: optionalBoolean,
};

export const CountedItemSchema = z.looseObject({
  uniqueName: optionalString,
  count: z.number().catch(1),
  type: z.string().catch("Unknown item"),
  key: optionalString,
});

export const RewardSchema = z.looseObject({
  items: z.array(z.string()).catch([]),
  countedItems: z.array(CountedItemSchema).catch([]),
  credits: optionalNumber,
  asString: optionalString,
  thumbnail: optionalString,
  color: optionalNumber,
});

export const MissionSchema = z.looseObject({
  node: optionalString,
  nodeKey: optionalString,
  type: optionalString,
  typeKey: optionalString,
  missionType: optionalString,
  missionTypeKey: optionalString,
  faction: optionalString,
  factionKey: optionalString,
  modifier: optionalString,
  modifierDescription: optionalString,
  level: optionalNumber,
  minEnemyLevel: optionalNumber,
  maxEnemyLevel: optionalNumber,
  reward: RewardSchema.nullish().transform((v) => v ?? undefined),
  nightmare: optionalBoolean,
  archwingRequired: optionalBoolean,
  isSharkwing: optionalBoolean,
});

export const AlertSchema = z.looseObject({
  ...TimedEntryBase,
  mission: MissionSchema.nullish().transform((v) => v ?? undefined),
  reward: RewardSchema.nullish().transform((v) => v ?? undefined),
  tag: optionalString,
});

export const ArbitrationSchema = z.looseObject({
  ...TimedEntryBase,
  node: optionalString,
  nodeKey: optionalString,
  type: optionalString,
  typeKey: optionalString,
  enemy: optionalString,
  enemyKey: optionalString,
  archwing: optionalBoolean,
  sharkwing: optionalBoolean,
});

export const ArchimedeaModifierSchema = z.looseObject({
  name: optionalString,
  key: optionalString,
  description: optionalString,
  isHard: optionalBoolean,
});

export const ArchimedeaMissionSchema = z.looseObject({
  faction: optionalString,
  factionKey: optionalString,
  missionType: optionalString,
  missionTypeKey: optionalString,
  deviation: ArchimedeaModifierSchema.nullish().transform((v) => v ?? undefined),
  risks: z.array(ArchimedeaModifierSchema).catch([]),
});

export const ArchimedeaSchema = z.looseObject({
  ...TimedEntryBase,
  type: optionalString,
  typeKey: optionalString,
  missions: z.array(ArchimedeaMissionSchema).catch([]),
  personalModifiers: z.array(ArchimedeaModifierSchema).catch([]),
});

export const ArchonHuntSchema = z.looseObject({
  ...TimedEntryBase,
  boss: optionalString,
  faction: optionalString,
  factionKey: optionalString,
  missions: z.array(MissionSchema).catch([]),
  variants: z.array(MissionSchema).catch([]),
  rewardPool: z
    .union([z.string(), z.array(z.string())])
    .nullish()
    .transform((v) => v ?? undefined),
});

export const CambionCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  timeLeft: optionalString,
});

export const CetusCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  isDay: optionalBoolean,
  timeLeft: optionalString,
  shortString: optionalString,
});

export const DuviriChoiceSchema = z.looseObject({
  category: optionalString,
  categoryKey: optionalString,
  choices: z.array(z.string()).catch([]),
});

export const DuviriCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  choices: z.array(DuviriChoiceSchema).catch([]),
});

export const EarthCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  isDay: optionalBoolean,
  timeLeft: optionalString,
});

export const WorldEventSchema = z.looseObject({
  ...TimedEntryBase,
  description: optionalString,
  tooltip: optionalString,
  node: optionalString,
  image: optionalString,
  icon: optionalString,
  rewards: z.array(RewardSchema).catch([]),
  nodes: z.array(z.string()).catch([]),
  faction: optionalString,
  health: optionalNumber,
  maximumScore: optionalNumber,
  currentScore: optionalNumber,
  scoreLocTag: optionalString,
});

export const FissureSchema = z.looseObject({
  ...TimedEntryBase,
  node: optionalString,
  nodeKey: optionalString,
  missionType: optionalString,
  missionTypeKey: optionalString,
  enemy: optionalString,
  enemyKey: optionalString,
  tier: optionalString,
  tierNum: optionalNumber,
  isHard: z.boolean().catch(false),
  isStorm: z.boolean().catch(false),
});

export const IndividualSchema = z.looseObject({
  faction: optionalString,
  factionKey: optionalString,
  reward: RewardSchema.nullish().transform((v) => v ?? undefined),
});

export const InvasionSchema = z.looseObject({
  ...TimedEntryBase,
  node: optionalString,
  nodeKey: optionalString,
  desc: optionalString,
  attacker: IndividualSchema.nullish().transform((v) => v ?? undefined),
  defender: IndividualSchema.nullish().transform((v) => v ?? undefined),
  count: optionalNumber,
  requiredRuns: optionalNumber,
  goal: optionalNumber,
  completion: optionalNumber,
  completed: z.boolean().catch(false),
  vsInfestation: z.boolean().catch(false),
  rewardTypes: z.array(z.string()).catch([]),
});

export const NightwaveChallengeSchema = z.looseObject({
  ...TimedEntryBase,
  title: z.string().catch("Unknown challenge"),
  desc: z.string().catch(""),
  reputation: z.number().catch(0),
  isDaily: z.boolean().catch(false),
  isElite: z.boolean().catch(false),
  isPermanent: z.boolean().catch(false),
});

export const NightwaveSchema = z.looseObject({
  ...TimedEntryBase,
  season: optionalNumber,
  tag: optionalString,
  phase: optionalNumber,
  activeChallenges: z.array(NightwaveChallengeSchema).catch([]),
});

export const SortieSchema = z.looseObject({
  ...TimedEntryBase,
  boss: optionalString,
  faction: optionalString,
  factionKey: optionalString,
  rewardPool: optionalString,
  missions: z.array(MissionSchema).catch([]),
  variants: z.array(MissionSchema).catch([]),
});

export const SteelPathRewardSchema = z.looseObject({
  name: z.string().catch("Unknown reward"),
  cost: optionalNumber,
  thumbnail: optionalString,
});

export const SteelPathSchema = z.looseObject({
  ...TimedEntryBase,
  currentReward: SteelPathRewardSchema.nullish().transform((v) => v ?? undefined),
  evergreens: z.array(SteelPathRewardSchema).catch([]),
  rotation: z
    .union([z.array(SteelPathRewardSchema), z.string()])
    .nullish()
    .transform((v) => (Array.isArray(v) ? v : [])),
  remaining: optionalString,
});

export const VallisCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  isWarm: optionalBoolean,
  timeLeft: optionalString,
});

export const VoidTraderInventoryItemSchema = z.looseObject({
  uniqueName: optionalString,
  item: optionalString,
  ducats: optionalNumber,
  credits: optionalNumber,
});

export const VoidTraderSchema = z.looseObject({
  ...TimedEntryBase,
  character: optionalString,
  location: optionalString,
  inventory: z.array(VoidTraderInventoryItemSchema).catch([]),
  psId: optionalString,
});

export const VaultTraderScheduleItemSchema = z.looseObject({
  expiry: optionalString,
  item: optionalString,
});

export const VaultTraderSchema = z.looseObject({
  ...TimedEntryBase,
  character: optionalString,
  location: optionalString,
  inventory: z.array(VoidTraderInventoryItemSchema).catch([]),
  schedule: z.array(VaultTraderScheduleItemSchema).catch([]),
});

export const ZarimanCycleSchema = z.looseObject({
  ...TimedEntryBase,
  state: optionalString,
  isCorpus: optionalBoolean,
  timeLeft: optionalString,
});

export const ConstructionProgressSchema = z.looseObject({
  id: optionalString,
  fomorianProgress: z.union([z.string(), z.number()]).transform(Number).catch(0),
  razorbackProgress: z.union([z.string(), z.number()]).transform(Number).catch(0),
  unknownProgress: z.union([z.string(), z.number()]).transform(Number).catch(0),
});

export const RawWorldStateSchema = z.looseObject({
  timestamp: optionalString,
  alerts: z.array(AlertSchema).catch([]),
  arbitration: ArbitrationSchema.nullish().catch(null),
  archimedeas: z.array(ArchimedeaSchema).catch([]),
  archonHunt: ArchonHuntSchema.nullish().catch(null),
  cambionCycle: CambionCycleSchema.nullish().catch(null),
  cetusCycle: CetusCycleSchema.nullish().catch(null),
  constructionProgress: ConstructionProgressSchema.nullish().catch(null),
  duviriCycle: DuviriCycleSchema.nullish().catch(null),
  earthCycle: EarthCycleSchema.nullish().catch(null),
  events: z.array(WorldEventSchema).catch([]),
  fissures: z.array(FissureSchema).catch([]),
  invasions: z.array(InvasionSchema).catch([]),
  nightwave: NightwaveSchema.nullish().catch(null),
  sortie: SortieSchema.nullish().catch(null),
  steelPath: SteelPathSchema.nullish().catch(null),
  vallisCycle: VallisCycleSchema.nullish().catch(null),
  vaultTrader: VaultTraderSchema.nullish().catch(null),
  voidTrader: VoidTraderSchema.nullish().catch(null),
  zarimanCycle: ZarimanCycleSchema.nullish().catch(null),
});

export type CountedItem = z.infer<typeof CountedItemSchema>;
export type Reward = z.infer<typeof RewardSchema>;
export type Mission = z.infer<typeof MissionSchema>;
export type Alert = z.infer<typeof AlertSchema>;
export type Arbitration = z.infer<typeof ArbitrationSchema>;
export type ArchimedeaModifier = z.infer<typeof ArchimedeaModifierSchema>;
export type ArchimedeaMission = z.infer<typeof ArchimedeaMissionSchema>;
export type Archimedea = z.infer<typeof ArchimedeaSchema>;
export type ArchonHunt = z.infer<typeof ArchonHuntSchema>;
export type CambionCycle = z.infer<typeof CambionCycleSchema>;
export type CetusCycle = z.infer<typeof CetusCycleSchema>;
export type DuviriChoice = z.infer<typeof DuviriChoiceSchema>;
export type DuviriCycle = z.infer<typeof DuviriCycleSchema>;
export type EarthCycle = z.infer<typeof EarthCycleSchema>;
export type WorldEvent = z.infer<typeof WorldEventSchema>;
export type Fissure = z.infer<typeof FissureSchema>;
export type Individual = z.infer<typeof IndividualSchema>;
export type Invasion = z.infer<typeof InvasionSchema>;
export type NightwaveChallenge = z.infer<typeof NightwaveChallengeSchema>;
export type Nightwave = z.infer<typeof NightwaveSchema>;
export type Sortie = z.infer<typeof SortieSchema>;
export type SteelPathReward = z.infer<typeof SteelPathRewardSchema>;
export type SteelPath = z.infer<typeof SteelPathSchema>;
export type VallisCycle = z.infer<typeof VallisCycleSchema>;
export type VoidTraderInventoryItem = z.infer<typeof VoidTraderInventoryItemSchema>;
export type VoidTrader = z.infer<typeof VoidTraderSchema> & {
  isActive: boolean;
};
export type VaultTrader = z.infer<typeof VaultTraderSchema>;
export type ZarimanCycle = z.infer<typeof ZarimanCycleSchema>;
export type ConstructionProgress = z.infer<typeof ConstructionProgressSchema>;

export interface WorldState {
  timestamp?: string;
  alerts: Alert[];
  arbitration: Arbitration | null;
  archimedeas: Archimedea[];
  archonHunt: ArchonHunt | null;
  cambionCycle: CambionCycle | null;
  cetusCycle: CetusCycle | null;
  constructionProgress: ConstructionProgress | null;
  duviriCycle: DuviriCycle | null;
  earthCycle: EarthCycle | null;
  events: WorldEvent[];
  fissures: Fissure[];
  invasions: Invasion[];
  nightwave: Nightwave | null;
  sortie: Sortie | null;
  steelPath: SteelPath | null;
  vallisCycle: VallisCycle | null;
  vaultTrader: VaultTrader | null;
  voidTrader: VoidTrader | null;
  zarimanCycle: ZarimanCycle | null;
}

const ARCHIMEDEA_LABEL_MAP: Record<string, string> = {
  CT_LAB: "Deep Archimedea",
  CT_HEX: "Temporal Archimedea",
};

export function normalizeArchimedeaType(raw?: string): string {
  if (!raw) return "Archimedea";
  const compact = raw.replace(/\s+/g, "").toUpperCase();
  if (compact in ARCHIMEDEA_LABEL_MAP) {
    return ARCHIMEDEA_LABEL_MAP[compact];
  }
  return raw;
}

const MAX_REASONABLE_YEAR = 2100;

export function isValidIsoTimestamp(value?: string): boolean {
  if (!value) return false;
  const date = new Date(value);
  const ms = date.getTime();
  if (Number.isNaN(ms)) return false;
  const year = date.getUTCFullYear();
  return year >= 2000 && year <= MAX_REASONABLE_YEAR;
}

export function normalizeArbitration(
  arbitration: Arbitration | null | undefined,
  nowMs = Date.now(),
): Arbitration | null {
  if (!arbitration) return null;
  if (arbitration.expired) return null;
  if (!arbitration.node || arbitration.node === "SolNode000") return null;
  if (arbitration.type === "Unknown" && !arbitration.enemy) return null;
  if (arbitration.expiry) {
    if (!isValidIsoTimestamp(arbitration.expiry)) return null;
    if (new Date(arbitration.expiry).getTime() <= nowMs) return null;
  }
  return arbitration;
}

export function normalizeVoidTrader(
  trader: z.infer<typeof VoidTraderSchema> | null | undefined,
  nowMs = Date.now(),
): VoidTrader | null {
  if (!trader) return null;

  const activationMs = isValidIsoTimestamp(trader.activation)
    ? new Date(trader.activation!).getTime()
    : null;
  const expiryMs = isValidIsoTimestamp(trader.expiry)
    ? new Date(trader.expiry!).getTime()
    : null;

  const isWithinWindow =
    activationMs !== null &&
    expiryMs !== null &&
    nowMs >= activationMs &&
    nowMs < expiryMs;

  const isActive =
    Boolean(trader.active) ||
    isWithinWindow ||
    (trader.inventory.length > 0 && (expiryMs === null || nowMs < expiryMs));

  return {
    ...trader,
    isActive,
  };
}

export function parseWorldState(
  raw: unknown,
  nowMs = Date.now(),
): WorldState {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid world state payload: expected an object");
  }

  const parsed = RawWorldStateSchema.parse(raw);

  return {
    timestamp: parsed.timestamp,
    alerts: parsed.alerts,
    arbitration: normalizeArbitration(parsed.arbitration, nowMs),
    archimedeas: parsed.archimedeas.map((item) => ({
      ...item,
      type: normalizeArchimedeaType(item.type ?? item.typeKey),
    })),
    archonHunt: parsed.archonHunt ?? null,
    cambionCycle: parsed.cambionCycle ?? null,
    cetusCycle: parsed.cetusCycle ?? null,
    constructionProgress: parsed.constructionProgress ?? null,
    duviriCycle: parsed.duviriCycle ?? null,
    earthCycle: parsed.earthCycle ?? null,
    events: parsed.events,
    fissures: parsed.fissures,
    invasions: parsed.invasions,
    nightwave: parsed.nightwave ?? null,
    sortie: parsed.sortie ?? null,
    steelPath: parsed.steelPath ?? null,
    vallisCycle: parsed.vallisCycle ?? null,
    vaultTrader: parsed.vaultTrader ?? null,
    voidTrader: normalizeVoidTrader(parsed.voidTrader, nowMs),
    zarimanCycle: parsed.zarimanCycle ?? null,
  };
}
