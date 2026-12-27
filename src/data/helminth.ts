export interface HelminthWarframe {
  id: string;
  name: string;
  ability: string;
}

/**
 * Canonical list of base Warframes subsumable by the Helminth.
 * Sorted alphabetically for fast peripheral scanning and search.
 */
export const HELMINTH_WARFRAMES: readonly HelminthWarframe[] = [
  { id: "ash", name: "Ash", ability: "Shuriken" },
  { id: "atlas", name: "Atlas", ability: "Petrify" },
  { id: "banshee", name: "Banshee", ability: "Silence" },
  { id: "baruuk", name: "Baruuk", ability: "Lull" },
  { id: "caliban", name: "Caliban", ability: "Sentient Wrath" },
  { id: "chroma", name: "Chroma", ability: "Elemental Ward" },
  { id: "citrine", name: "Citrine", ability: "Fractured Blast" },
  { id: "cyte-09", name: "Cyte-09", ability: "Evade" },
  { id: "dagath", name: "Dagath", ability: "Wyrd Scythes" },
  { id: "dante", name: "Dante", ability: "Dark Verse" },
  { id: "ember", name: "Ember", ability: "Fire Blast" },
  { id: "equinox", name: "Equinox", ability: "Rest & Rage" },
  { id: "excalibur", name: "Excalibur", ability: "Radial Blind" },
  { id: "frost", name: "Frost", ability: "Ice Wave" },
  { id: "gara", name: "Gara", ability: "Spectrorage" },
  { id: "garuda", name: "Garuda", ability: "Blood Altar" },
  { id: "gauss", name: "Gauss", ability: "Thermal Sunder" },
  { id: "grendel", name: "Grendel", ability: "Nourish" },
  { id: "gyre", name: "Gyre", ability: "Coil Horizon" },
  { id: "harrow", name: "Harrow", ability: "Condemn" },
  { id: "hildryn", name: "Hildryn", ability: "Pillage" },
  { id: "hydroid", name: "Hydroid", ability: "Tempest Barrage" },
  { id: "inaros", name: "Inaros", ability: "Desiccation" },
  { id: "ivara", name: "Ivara", ability: "Quiver" },
  { id: "jade", name: "Jade", ability: "Ophanim Eyes" },
  { id: "khora", name: "Khora", ability: "Ensnare" },
  { id: "koumei", name: "Koumei", ability: "Omamori" },
  { id: "kullervo", name: "Kullervo", ability: "Wrathful Advance" },
  { id: "lavos", name: "Lavos", ability: "Vial Rush" },
  { id: "limbo", name: "Limbo", ability: "Banish" },
  { id: "loki", name: "Loki", ability: "Decoy" },
  { id: "mag", name: "Mag", ability: "Pull" },
  { id: "mesa", name: "Mesa", ability: "Shooting Gallery" },
  { id: "mirage", name: "Mirage", ability: "Eclipse" },
  { id: "nekros", name: "Nekros", ability: "Terrify" },
  { id: "nezha", name: "Nezha", ability: "Fire Walker" },
  { id: "nidus", name: "Nidus", ability: "Larva" },
  { id: "nova", name: "Nova", ability: "Null Star" },
  { id: "nyx", name: "Nyx", ability: "Mind Control" },
  { id: "oberon", name: "Oberon", ability: "Smite" },
  { id: "octavia", name: "Octavia", ability: "Resonator" },
  { id: "protea", name: "Protea", ability: "Dispensary" },
  { id: "qorvex", name: "Qorvex", ability: "Chyrinka Pillar" },
  { id: "revenant", name: "Revenant", ability: "Reave" },
  { id: "rhino", name: "Rhino", ability: "Roar" },
  { id: "saryn", name: "Saryn", ability: "Molt" },
  { id: "sevagoth", name: "Sevagoth", ability: "Gloom" },
  { id: "styanax", name: "Styanax", ability: "Tharros Strike" },
  { id: "temple", name: "Temple", ability: "Pyrotechnics" },
  { id: "titania", name: "Titania", ability: "Spellbind" },
  { id: "trinity", name: "Trinity", ability: "Well of Life" },
  { id: "valkyr", name: "Valkyr", ability: "Warcry" },
  { id: "vauban", name: "Vauban", ability: "Tesla Nervos" },
  { id: "volt", name: "Volt", ability: "Shock" },
  { id: "voruna", name: "Voruna", ability: "Lycath's Hunt" },
  { id: "wisp", name: "Wisp", ability: "Breach Surge" },
  { id: "wukong", name: "Wukong", ability: "Defy" },
  { id: "xaku", name: "Xaku", ability: "Xata's Whisper" },
  { id: "yareli", name: "Yareli", ability: "Aquablades" },
  { id: "zephyr", name: "Zephyr", ability: "Airburst" },
] as const;

export const HELMINTH_WARFRAME_IDS = new Set(
  HELMINTH_WARFRAMES.map((wf) => wf.id),
);
