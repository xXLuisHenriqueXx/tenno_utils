import { beforeEach, describe, expect, it } from "vitest";
import {
  createDefaultEconomyState,
  useEconomyStore,
} from "@/stores/economy.store";
import { getWarframeMarketUrl, toWarframeMarketSlug } from "./warframeMarket";

describe("warframe.market slug sanitization", () => {
  it("converts item names with spaces, accents, punctuation, and ampersands cleanly", () => {
    expect(toWarframeMarketSlug("Protea Prime Set")).toBe("protea_prime_set");
    expect(getWarframeMarketUrl("Protea Prime Set")).toBe(
      "https://warframe.market/items/protea_prime_set",
    );

    expect(toWarframeMarketSlug("  Ack & Brunt  ")).toBe("ack_and_brunt");
    expect(toWarframeMarketSlug("Saryn Prime — Neuroptics")).toBe(
      "saryn_prime_neuroptics",
    );
    expect(toWarframeMarketSlug("Glaive Prime (Blueprint)")).toBe(
      "glaive_prime_blueprint",
    );
    expect(getWarframeMarketUrl("   ")).toBe("https://warframe.market/");
  });
});

describe("economy store (Nightwave & Session Platinum)", () => {
  const monday = new Date("2026-12-21T12:00:00.000Z");

  beforeEach(() => {
    useEconomyStore.setState(createDefaultEconomyState(monday));
  });

  it("resets completed Nightwave acts automatically on Monday 00:00 UTC rollover", () => {
    useEconomyStore.getState().toggleNightwaveChallenge("act-1", monday);
    expect(useEconomyStore.getState().completedNightwaveIds).toEqual(["act-1"]);

    const nextMonday = new Date("2026-12-28T00:00:00.000Z");
    useEconomyStore.getState().syncNightwaveWeek(nextMonday);
    expect(useEconomyStore.getState().completedNightwaveIds).toEqual([]);
  });

  it("updates session Platinum automatically when completing sell and buy listings", () => {
    const store = useEconomyStore.getState();
    const sell = store.addTradeListing({
      itemName: "Protea Prime Set",
      type: "sell",
      targetPlatinum: 85,
    });
    const buy = store.addTradeListing({
      itemName: "Arcane Energize",
      type: "buy",
      targetPlatinum: 40,
    });

    useEconomyStore.getState().completeTradeListing(sell!.id);
    expect(useEconomyStore.getState().sessionPlatinum).toBe(85);

    useEconomyStore.getState().completeTradeListing(buy!.id);
    expect(useEconomyStore.getState().sessionPlatinum).toBe(45);

    useEconomyStore.getState().resetSessionPlatinum();
    expect(useEconomyStore.getState().sessionPlatinum).toBe(0);
  });
});
