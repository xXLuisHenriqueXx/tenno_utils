import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Countdown, GameIcon, SectionCard } from "@/components/domain";
import { Fissures } from "@/routes/-components/Fissures";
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

    fireEvent.click(screen.getByRole("button", { name: "Axi" }));
    expect(screen.queryByText("Hepit")).not.toBeInTheDocument();
    expect(screen.getByText("Apollo")).toBeInTheDocument();
  });
});
