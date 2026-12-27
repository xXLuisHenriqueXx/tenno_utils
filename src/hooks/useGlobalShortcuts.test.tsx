import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { resolveVisibleSections } from "@/data/layout-presets";
import { SECTION_IDS } from "@/stores/preferences.store";
import { useGlobalShortcuts } from "./useGlobalShortcuts";

function ShortcutHarness(props: {
  onToggleGameplay: () => void;
  onFocusSearch: () => void;
  onToggleCheatSheet: () => void;
  onToggleMute: () => void;
  onEscape: () => void;
}) {
  useGlobalShortcuts(props);
  return (
    <div>
      <input aria-label="Search input" />
      <textarea aria-label="Notes textarea" />
      <div contentEditable aria-label="Editable div" />
    </div>
  );
}

describe("useGlobalShortcuts", () => {
  it("triggers G, /, ?, M, and Escape when focus is outside editable elements", () => {
    const handlers = {
      onToggleGameplay: vi.fn(),
      onFocusSearch: vi.fn(),
      onToggleCheatSheet: vi.fn(),
      onToggleMute: vi.fn(),
      onEscape: vi.fn(),
    };

    render(<ShortcutHarness {...handlers} />);

    fireEvent.keyDown(window, { key: "g" });
    fireEvent.keyDown(window, { key: "/" });
    fireEvent.keyDown(window, { key: "?" });
    fireEvent.keyDown(window, { key: "M" });
    fireEvent.keyDown(window, { key: "Escape" });

    expect(handlers.onToggleGameplay).toHaveBeenCalledTimes(1);
    expect(handlers.onFocusSearch).toHaveBeenCalledTimes(1);
    expect(handlers.onToggleCheatSheet).toHaveBeenCalledTimes(1);
    expect(handlers.onToggleMute).toHaveBeenCalledTimes(1);
    expect(handlers.onEscape).toHaveBeenCalledTimes(1);
  });

  it("ignores character shortcuts when focus is inside input, textarea, or contenteditable", () => {
    const handlers = {
      onToggleGameplay: vi.fn(),
      onFocusSearch: vi.fn(),
      onToggleCheatSheet: vi.fn(),
      onToggleMute: vi.fn(),
      onEscape: vi.fn(),
    };

    render(<ShortcutHarness {...handlers} />);

    const input = screen.getByLabelText("Search input");
    const textarea = screen.getByLabelText("Notes textarea");

    fireEvent.keyDown(input, { key: "g" });
    fireEvent.keyDown(input, { key: "/" });
    fireEvent.keyDown(input, { key: "?" });
    fireEvent.keyDown(input, { key: "m" });
    fireEvent.keyDown(textarea, { key: "g" });

    expect(handlers.onToggleGameplay).not.toHaveBeenCalled();
    expect(handlers.onFocusSearch).not.toHaveBeenCalled();
    expect(handlers.onToggleCheatSheet).not.toHaveBeenCalled();
    expect(handlers.onToggleMute).not.toHaveBeenCalled();

    // Escape still works from inputs to dismiss/clear
    fireEvent.keyDown(input, { key: "Escape" });
    expect(handlers.onEscape).toHaveBeenCalledTimes(1);
  });
});

describe("resolveVisibleSections (layout presets)", () => {
  it("applies focus presets cleanly without mutating manual pins", () => {
    const pins = ["cycles", "fissures"] as const;
    const relic = resolveVisibleSections({
      sectionOrder: [...SECTION_IDS],
      hiddenSections: [],
      pinnedSections: [...pins],
      gameplayMode: false,
      layoutProfile: "relicFarm",
    });

    expect(relic).toEqual(["fissures", "farmWishlist", "foundry", "trade"]);

    const openWorld = resolveVisibleSections({
      sectionOrder: [...SECTION_IDS],
      hiddenSections: [],
      pinnedSections: [...pins],
      gameplayMode: false,
      layoutProfile: "openWorld",
    });
    expect(openWorld).toEqual(["cycles", "alerts", "invasions"]);
  });
});
