import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Countdown, GameIcon, SectionCard } from "@/components/domain";
import { computeCycleRemainingPercent } from "@/components/domain/CycleProgressBar";
import { Cycles } from "@/routes/-components/Cycles";
import { DuviriCircuit } from "@/routes/-components/DuviriCircuit";
import { Fissures } from "@/routes/-components/Fissures";
import { Invasions } from "@/routes/-components/Invasions";
import { SteelPath } from "@/routes/-components/SteelPath";
import { VendorsSummary } from "@/routes/-components/VendorsSummary";
import { usePreferencesStore } from "@/stores/preferences.store";

describe("Domain components smoke tests", () => {
  it("renders SectionCard loading, error+retry, empty, and content states", () => {
    const onRetry = vi.fn();

    const { rerender } = render(
      <SectionCard title="Alerts" isLoading language="en" />,
    );
    expect(screen.getByText("Alerts")).toBeInTheDocument();

    rerender(
      <SectionCard
        title="Alerts"
        isError
        errorMessage="Timeout"
        onRetry={onRetry}
        language="en"
      />,
    );
    expect(screen.getByText("Timeout")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <SectionCard
        title="Alerts"
        isEmpty
        emptyTitle="No alerts"
        emptyDescription="Quiet system"
        language="en"
      />,
    );
    expect(screen.getByText("No alerts")).toBeInTheDocument();
    expect(screen.getByText("Quiet system")).toBeInTheDocument();
  });

  it("renders Countdown and GameIcon fallback cleanly", () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    render(
      <div>
        <Countdown target={future} language="en" />
        <GameIcon alt="Unknown faction" />
      </div>,
    );

    expect(screen.getByRole("img", { name: "Unknown faction" })).toBeInTheDocument();
    expect(screen.getByText(/1h 5\dm|2h 0m/)).toBeInTheDocument();
  });

  it("filters unified Fissures by relic tier", () => {
    usePreferencesStore.getState().resetPreferences();

    render(
      <Fissures
        open
        onOpenChange={() => {}}
        compact={false}
        language="en"
        data={[
          {
            id: "f1",
            node: "Hepit (Void)",
            missionType: "Capture",
            missionTypeKey: "Capture",
            enemy: "Orokin",
            enemyKey: "Orokin",
            tier: "Lith",
            tierNum: 1,
            isHard: false,
            isStorm: false,
            expiry: new Date(Date.now() + 3600_000).toISOString(),
          },
          {
            id: "f2",
            node: "Apollo (Lua)",
            missionType: "Disruption",
            missionTypeKey: "Disruption",
            enemy: "Corpus",
            enemyKey: "Corpus",
            tier: "Axi",
            tierNum: 4,
            isHard: false,
            isStorm: false,
            expiry: new Date(Date.now() + 3600_000).toISOString(),
          },
        ]}
      />,
    );

    expect(screen.getByText("Hepit")).toBeInTheDocument();
    expect(screen.getByText("Apollo")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Relic and mission filters/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Axi" }));
    expect(screen.queryByText("Hepit")).not.toBeInTheDocument();
    expect(screen.getByText("Apollo")).toBeInTheDocument();
  });

  it("renders Cycles in horizontal strip mode and compact VendorsSummary", () => {
    const expiry = new Date(Date.now() + 3600_000).toISOString();

    render(
      <div>
        <Cycles
          open
          onOpenChange={() => {}}
          compact={false}
          language="en"
          variant="strip"
          cetus={{ state: "day", isDay: true, expiry }}
          vallis={{ state: "cold", isWarm: false, expiry }}
          cambion={{ state: "fass", expiry }}
          duviri={{ state: "joy", expiry, choices: [] }}
          zariman={{ state: "grineer", expiry }}
          earth={{ state: "day", isDay: true, expiry }}
        />
        <VendorsSummary
          open
          onOpenChange={() => {}}
          compact={false}
          language="en"
          voidTrader={{
            isActive: false,
            character: "Baro Ki'Teer",
            location: "Larunda Relay (Mercury)",
            activation: expiry,
            expiry,
            inventory: [],
          }}
          steelPath={{
            expiry,
            currentReward: { name: "Umbra Forma Blueprint", cost: 150 },
            evergreens: [],
            rotation: [],
          }}
          vaultTrader={null}
        />
      </div>,
    );

    expect(screen.getByText("Cetus")).toBeInTheDocument();
    expect(screen.getByText("Orb Vallis")).toBeInTheDocument();
    expect(screen.getByText("Baro Ki'Teer")).toBeInTheDocument();
    expect(screen.getByText("Umbra Forma Blueprint")).toBeInTheDocument();
  });

  it("renders high-volume Void Fissures (35 items) inside a scrollable viewport without dropping items", () => {
    usePreferencesStore.getState().resetPreferences();

    const expiry = new Date(Date.now() + 3600_000).toISOString();
    const manyFissures = Array.from({ length: 35 }, (_, idx) => ({
      id: `fissure-${idx + 1}`,
      node: `Node${idx + 1} (Void)`,
      missionType: idx % 2 === 0 ? "Capture" : "Exterminate",
      missionTypeKey: idx % 2 === 0 ? "Capture" : "Exterminate",
      enemy: "Orokin",
      enemyKey: "Orokin",
      tier: (["Lith", "Meso", "Neo", "Axi", "Omnia"] as const)[idx % 5],
      tierNum: (idx % 5) + 1,
      isHard: idx % 3 === 0,
      isStorm: false,
      expired: false,
      expiry,
    }));

    const { container } = render(
      <Fissures
        open
        onOpenChange={() => {}}
        compact={false}
        language="en"
        data={manyFissures}
      />,
    );

    // First and last items are both rendered in full without truncation
    expect(screen.getByText("Node1")).toBeInTheDocument();
    expect(screen.getByText("Node35")).toBeInTheDocument();

    // ScrollArea viewport has explicit vertical scroll + max-h inheritance
    const viewport = container.querySelector(
      '[data-slot="scroll-area-viewport"]',
    );
    expect(viewport).not.toBeNull();
    expect(viewport?.className).toContain("overflow-y-auto");
    expect(viewport?.className).toContain("max-h-[inherit]");
  });

  it("highlights valuable invasions at top and collapses common invasions by default", () => {
    usePreferencesStore.getState().resetPreferences();

    render(
      <Invasions
        open
        onOpenChange={() => {}}
        compact={false}
        language="en"
        data={[
          {
            id: "inv-val",
            node: "Helene (Saturn)",
            desc: "Grineer Offensive",
            completion: 40,
            completed: false,
            vsInfestation: false,
            rewardTypes: [],
            attacker: {
              faction: "Grineer",
              reward: {
                items: [],
                countedItems: [{ count: 1, type: "Orokin Catalyst Blueprint" }],
              },
            },
            defender: {
              faction: "Corpus",
              reward: {
                items: [],
                countedItems: [{ count: 3, type: "Fieldron" }],
              },
            },
          },
          {
            id: "inv-com",
            node: "Io (Jupiter)",
            desc: "Corpus Siege",
            completion: 65,
            completed: false,
            vsInfestation: false,
            rewardTypes: [],
            attacker: {
              faction: "Corpus",
              reward: {
                items: [],
                countedItems: [{ count: 3, type: "Fieldron" }],
              },
            },
            defender: {
              faction: "Grineer",
              reward: {
                items: [],
                countedItems: [{ count: 3, type: "Detonite Injector" }],
              },
            },
          },
        ]}
      />,
    );

    // Valuable invasion visible immediately with High Value badge
    expect(screen.getByText("Helene")).toBeInTheDocument();
    expect(screen.getByText("High Value")).toBeInTheDocument();

    // Common invasion hidden by default behind toggle
    expect(screen.queryByText("Io")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Show common invasions/i }));
    expect(screen.getByText("Io")).toBeInTheDocument();
  });

  it("highlights Umbra Forma in SteelPath and renders Duviri Circuit rotations", () => {
    const expiry = new Date(Date.now() + 3600_000).toISOString();

    render(
      <div>
        <SteelPath
          open
          onOpenChange={() => {}}
          compact={false}
          language="en"
          data={{
            expiry,
            currentReward: { name: "Umbra Forma Blueprint", cost: 150 },
            evergreens: [],
            rotation: [],
          }}
        />
        <DuviriCircuit
          open
          onOpenChange={() => {}}
          compact={false}
          language="en"
          data={{
            state: "joy",
            expiry,
            choices: [
              { category: "normal", choices: ["Excalibur", "Trinity", "Ember"] },
              { category: "hard", choices: ["Torid", "Dual Toxocyst"] },
            ],
          }}
        />
      </div>,
    );

    expect(screen.getByText("Highlight: Umbra Forma!")).toBeInTheDocument();
    expect(screen.getAllByText("Torid").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Excalibur")).toBeInTheDocument();
  });

  it("computes open-world cycle remaining percentage accurately", () => {
    const now = new Date("2026-12-14T12:00:00.000Z").getTime();
    const pct = computeCycleRemainingPercent({
      cycleId: "cetus",
      state: "day",
      activation: new Date(now - 25 * 60_000).toISOString(),
      expiry: new Date(now + 75 * 60_000).toISOString(),
      nowMs: now,
    });
    expect(pct).toBeCloseTo(75, 1);

    // Fallback without activation (Cetus night = 50m, 25m remaining = 50%)
    const fallbackPct = computeCycleRemainingPercent({
      cycleId: "cetus",
      state: "night",
      expiry: new Date(now + 25 * 60_000).toISOString(),
      nowMs: now,
    });
    expect(fallbackPct).toBeCloseTo(50, 1);
  });
});
