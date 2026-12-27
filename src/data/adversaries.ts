export const REQUIEM_MODS = [
  { id: "fass", name: "Fass", isWildcard: false },
  { id: "jahu", name: "Jahu", isWildcard: false },
  { id: "khra", name: "Khra", isWildcard: false },
  { id: "lohk", name: "Lohk", isWildcard: false },
  { id: "netra", name: "Netra", isWildcard: false },
  { id: "ris", name: "Ris", isWildcard: false },
  { id: "vome", name: "Vome", isWildcard: false },
  { id: "xata", name: "Xata", isWildcard: false },
  { id: "oull", name: "Oull", isWildcard: true },
] as const;

export type RequiemModId = (typeof REQUIEM_MODS)[number]["id"];

export const REQUIEM_MOD_IDS: readonly RequiemModId[] = REQUIEM_MODS.map(
  (m) => m.id,
);

export const ANTIVIRUS_MODS = [
  { id: "anti-v", name: "Anti-V" },
  { id: "byteryte", name: "ByteRyte" },
  { id: "computer-cop", name: "Computer Cop" },
  { id: "drive-duster", name: "Drive-Duster" },
  { id: "keep-clean", name: "Keep-Clean" },
  { id: "soft-safe", name: "Soft Safe" },
  { id: "trojan-tracker", name: "Trojan Tracker" },
  { id: "worm-away", name: "Worm Away" },
] as const;

export type AntivirusModId = (typeof ANTIVIRUS_MODS)[number]["id"];

export const ANTIVIRUS_MOD_IDS: readonly AntivirusModId[] = ANTIVIRUS_MODS.map(
  (m) => m.id,
);
