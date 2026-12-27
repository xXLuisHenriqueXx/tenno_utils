export interface FactionElementalEntry {
  id: string;
  namePt: string;
  nameEn: string;
  weaknessesPt: string[];
  weaknessesEn: string[];
  resistancesPt: string[];
  resistancesEn: string[];
  accentClass: string;
}

/**
 * Post-damage rework faction vulnerabilities (1.5x) and resistances (0.5x).
 */
export const FACTION_ELEMENTAL_WEAKNESSES: readonly FactionElementalEntry[] = [
  {
    id: "grineer",
    namePt: "Grineer",
    nameEn: "Grineer",
    weaknessesPt: ["Impacto", "Corrosivo"],
    weaknessesEn: ["Impact", "Corrosive"],
    resistancesPt: [],
    resistancesEn: [],
    accentClass: "border-orange-500/35 bg-orange-500/8",
  },
  {
    id: "corpus",
    namePt: "Corpus",
    nameEn: "Corpus",
    weaknessesPt: ["Perfuração", "Magnético"],
    weaknessesEn: ["Puncture", "Magnetic"],
    resistancesPt: [],
    resistancesEn: [],
    accentClass: "border-sky-500/35 bg-sky-500/8",
  },
  {
    id: "infested",
    namePt: "Infested",
    nameEn: "Infested",
    weaknessesPt: ["Cortante", "Calor"],
    weaknessesEn: ["Slash", "Heat"],
    resistancesPt: [],
    resistancesEn: [],
    accentClass: "border-emerald-500/35 bg-emerald-500/8",
  },
  {
    id: "corrupted",
    namePt: "Corrupted / Orokin",
    nameEn: "Corrupted / Orokin",
    weaknessesPt: ["Perfuração", "Viral"],
    weaknessesEn: ["Puncture", "Viral"],
    resistancesPt: ["Radiação"],
    resistancesEn: ["Radiation"],
    accentClass: "border-gold/40 bg-gold/8",
  },
  {
    id: "sentient",
    namePt: "Sentient",
    nameEn: "Sentient",
    weaknessesPt: ["Frio", "Radiação"],
    weaknessesEn: ["Cold", "Radiation"],
    resistancesPt: ["Corrosivo"],
    resistancesEn: ["Corrosive"],
    accentClass: "border-rose-500/35 bg-rose-500/8",
  },
  {
    id: "narmer",
    namePt: "Narmer",
    nameEn: "Narmer",
    weaknessesPt: ["Cortante", "Toxina"],
    weaknessesEn: ["Slash", "Toxin"],
    resistancesPt: ["Magnético"],
    resistancesEn: ["Magnetic"],
    accentClass: "border-amber-500/35 bg-amber-500/8",
  },
  {
    id: "murmur",
    namePt: "Murmur",
    nameEn: "The Murmur",
    weaknessesPt: ["Eletricidade", "Radiação"],
    weaknessesEn: ["Electricity", "Radiation"],
    resistancesPt: ["Viral"],
    resistancesEn: ["Viral"],
    accentClass: "border-stone-400/35 bg-stone-400/8",
  },
  {
    id: "scaldra",
    namePt: "Scaldra",
    nameEn: "Scaldra",
    weaknessesPt: ["Impacto", "Corrosivo"],
    weaknessesEn: ["Impact", "Corrosive"],
    resistancesPt: ["Gás"],
    resistancesEn: ["Gas"],
    accentClass: "border-lime-500/35 bg-lime-500/8",
  },
  {
    id: "techrot",
    namePt: "Techrot",
    nameEn: "Techrot",
    weaknessesPt: ["Gás", "Magnético"],
    weaknessesEn: ["Gas", "Magnetic"],
    resistancesPt: ["Viral"],
    resistancesEn: ["Viral"],
    accentClass: "border-fuchsia-500/35 bg-fuchsia-500/8",
  },
] as const;

export interface ArchonShardFusionEntry {
  id: "violet" | "topaz" | "emerald";
  namePt: string;
  nameEn: string;
  recipePt: [string, string];
  recipeEn: [string, string];
  colors: [string, string, string]; // [inputA, inputB, result]
  highlightsPt: string[];
  highlightsEn: string[];
}

export const ARCHON_SHARD_FUSIONS: readonly ArchonShardFusionEntry[] = [
  {
    id: "violet",
    namePt: "Violeta",
    nameEn: "Violet",
    recipePt: ["Vermelho (Crimson)", "Azul (Azure)"],
    recipeEn: ["Red (Crimson)", "Blue (Azure)"],
    colors: ["#dc2626", "#2563eb", "#9333ea"],
    highlightsPt: [
      "+Dano Crítico Melee (dobra se Energia Máx ≥ 500)",
      "+Dano Elétrico em Armas Primárias (escala por shard)",
      "Efeito Equilibrium (Orbes de Vida/Energia)",
    ],
    highlightsEn: [
      "+Melee Crit Damage (doubles at ≥ 500 Max Energy)",
      "+Primary Electricity Damage (scales per shard)",
      "Equilibrium effect (Health/Energy Orb conversion)",
    ],
  },
  {
    id: "topaz",
    namePt: "Topázio",
    nameEn: "Topaz",
    recipePt: ["Vermelho (Crimson)", "Amarelo (Amber)"],
    recipeEn: ["Red (Crimson)", "Yellow (Amber)"],
    colors: ["#dc2626", "#eab308", "#f97316"],
    highlightsPt: [
      "+Chance Crítica Secundária por abate com Calor (acumulável)",
      "+Dano de Habilidade contra inimigos com Radiação",
      "Regenera Escudos ao aplicar Explosão (Blast)",
    ],
    highlightsEn: [
      "+Secondary Crit Chance per Heat kill (stacking)",
      "+Ability Damage vs enemies affected by Radiation",
      "Regenerate Shields on Blast status",
    ],
  },
  {
    id: "emerald",
    namePt: "Esmeralda",
    nameEn: "Emerald",
    recipePt: ["Azul (Azure)", "Amarelo (Amber)"],
    recipeEn: ["Blue (Azure)", "Yellow (Amber)"],
    colors: ["#2563eb", "#eab308", "#10b981"],
    highlightsPt: [
      "+2/+3 Stacks Máx de Corrosivo (full armor strip com 2 shards)",
      "+Dano de Status de Toxina",
      "+Dano de Habilidade contra inimigos com Corrosivo",
    ],
    highlightsEn: [
      "+2/+3 Max Corrosive stacks (full armor strip with 2 shards)",
      "+Toxin Status Effect damage",
      "+Ability Damage vs enemies affected by Corrosive",
    ],
  },
] as const;

export const BASE_ARCHON_SHARDS = [
  {
    id: "crimson",
    color: "#dc2626",
    namePt: "Vermelho (Crimson)",
    nameEn: "Red (Crimson)",
    summaryPt: "Força / Duração de Habilidade, Crítico Melee e Primária",
    summaryEn: "Ability Strength / Duration, Melee & Primary Crit",
  },
  {
    id: "azure",
    color: "#2563eb",
    namePt: "Azul (Azure)",
    nameEn: "Blue (Azure)",
    summaryPt: "Vida, Escudo, Armadura, Energia Máx e Regen de Vida",
    summaryEn: "Health, Shield, Armor, Max Energy & Health Regen",
  },
  {
    id: "amber",
    color: "#eab308",
    namePt: "Amarelo (Amber)",
    nameEn: "Yellow (Amber)",
    summaryPt: "Velocidade de Conjuração, Parkour e Eficiência de Orbes",
    summaryEn: "Casting Speed, Parkour Velocity & Orb Efficiency",
  },
] as const;
