import { createElement } from "react";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { FoundryAlertsObserver } from "@/routes/-components/FoundryTracker";
import {
  FOUNDRY_PRESETS,
  analyzeRequiemSlots,
  createDefaultSessionTools,
  useSessionToolsStore,
} from "./sessionTools.store";

describe("Foundry Tracker store", () => {
  const baseNow = new Date("2026-12-27T12:00:00.000Z").getTime();

  beforeEach(() => {
    useSessionToolsStore.setState(createDefaultSessionTools());
  });

  it("creates exact durations for 23h Forma, 12h/24h Weapons, 72h Warframe, and custom crafts", () => {
    const store = useSessionToolsStore.getState();

    const forma = store.startFoundryPreset("forma", "Forma", baseNow);
    const w12 = store.startFoundryPreset("weapon12", undefined, baseNow);
    const w24 = store.startFoundryPreset("weapon24", undefined, baseNow);
    const frame = store.startFoundryPreset("warframe", undefined, baseNow);
    const custom = store.startCustomFoundryItem("Orokin Catalyst", 24, baseNow);

    expect(forma.endsAt - forma.startedAt).toBe(
      FOUNDRY_PRESETS.forma.hours * 3_600_000,
    );
    expect(w12.endsAt - w12.startedAt).toBe(12 * 3_600_000);
    expect(w24.endsAt - w24.startedAt).toBe(24 * 3_600_000);
    expect(frame.endsAt - frame.startedAt).toBe(72 * 3_600_000);
    expect(custom?.endsAt).toBe(baseNow + 24 * 3_600_000);
  });

  it("tracks one-shot notified state and supports 1-click restartForma", () => {
    const store = useSessionToolsStore.getState();
    const forma = store.startFoundryPreset("forma", "Forma", baseNow);

    expect(useSessionToolsStore.getState().foundryItems[0]?.notified).toBe(
      false,
    );

    useSessionToolsStore.getState().markFoundryNotified(forma.id);
    expect(useSessionToolsStore.getState().foundryItems[0]?.notified).toBe(
      true,
    );

    const nextNow = baseNow + 23 * 3_600_000 + 1000;
    const restarted = useSessionToolsStore
      .getState()
      .restartForma(forma.id, nextNow);

    const items = useSessionToolsStore.getState().foundryItems;
    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe(restarted.id);
    expect(items[0]?.notified).toBe(false);
    expect(items[0]?.endsAt).toBe(nextNow + 23 * 3_600_000);
  });

  it("fires a single completion notification when a Foundry craft finishes", () => {
    const toastSpy = vi.spyOn(toast, "success").mockImplementation(() => "");
    const pastStart = Date.now() - 24 * 3_600_000;

    useSessionToolsStore
      .getState()
      .startFoundryPreset("forma", "Forma", pastStart);

    const { rerender } = render(
      createElement(FoundryAlertsObserver, {
        notificationsEnabled: false,
        soundMuted: true,
        language: "en",
      }),
    );

    expect(toastSpy).toHaveBeenCalledTimes(1);
    expect(useSessionToolsStore.getState().foundryItems[0]?.notified).toBe(
      true,
    );

    // Re-rendering does not trigger a duplicate alert for the same craft
    rerender(
      createElement(FoundryAlertsObserver, {
        notificationsEnabled: false,
        soundMuted: true,
        language: "en",
      }),
    );
    expect(toastSpy).toHaveBeenCalledTimes(1);

    toastSpy.mockRestore();
  });
});

describe("Adversary Tracker deduction & Coda state", () => {
  beforeEach(() => {
    useSessionToolsStore.setState(createDefaultSessionTools());
  });

  it("deduces Requiem slot candidates and eliminates wrong/confirmed mods", () => {
    const analysis = analyzeRequiemSlots(
      ["fass", "jahu", "ris"],
      [
        {
          id: "a1",
          slots: [{ mod: "fass", result: "wrong" }, null, null],
        },
        {
          id: "a2",
          slots: [
            { mod: "jahu", result: "wrong" },
            { mod: "fass", result: "correct" },
            null,
          ],
        },
      ],
    );

    // Slot 1: fass & jahu failed -> only ris remains (deduced!)
    expect(analysis[0].confirmedMod).toBeNull();
    expect(analysis[0].wrongMods).toEqual(["fass", "jahu"]);
    expect(analysis[0].deducedMod).toBe("ris");

    // Slot 2: fass confirmed!
    expect(analysis[1].confirmedMod).toBe("fass");
    expect(analysis[1].deducedMod).toBe("fass");

    // Slot 3: fass taken in Slot 2 -> candidates jahu, ris
    expect(analysis[2].candidateMods).toEqual(["jahu", "ris"]);
  });

  it("cycles Technocyte Coda Antivirus mods and clamps disinfection percent", () => {
    const store = useSessionToolsStore.getState();
    store.setAdversaryType("coda");

    // Untested -> Discarded
    store.cycleAntivirusMod("anti-v");
    expect(useSessionToolsStore.getState().adversary.discardedAntivirus).toEqual([
      "anti-v",
    ]);

    // Discarded -> Correct
    useSessionToolsStore.getState().cycleAntivirusMod("anti-v");
    expect(useSessionToolsStore.getState().adversary.discardedAntivirus).toEqual(
      [],
    );
    expect(useSessionToolsStore.getState().adversary.correctAntivirus).toBe(
      "anti-v",
    );

    // Clamps disinfection 0..100
    useSessionToolsStore.getState().setDisinfectionPercent(135);
    expect(useSessionToolsStore.getState().adversary.disinfectionPercent).toBe(
      100,
    );

    // Reset clears everything cleanly
    useSessionToolsStore.getState().resetAdversary();
    expect(useSessionToolsStore.getState().adversary.correctAntivirus).toBeNull();
    expect(useSessionToolsStore.getState().adversary.disinfectionPercent).toBe(0);
  });
});
