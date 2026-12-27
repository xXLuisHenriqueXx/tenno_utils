/**
 * Sanitizes a Warframe item name into a `warframe.market` item URL slug.
 * Example: "Protea Prime Set" -> "protea_prime_set"
 */
export function toWarframeMarketSlug(itemName: string): string {
  return itemName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]+/g, "")
    .trim()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function getWarframeMarketUrl(itemName: string): string {
  const slug = toWarframeMarketSlug(itemName);
  if (!slug) return "https://warframe.market/";
  return `https://warframe.market/items/${slug}`;
}
