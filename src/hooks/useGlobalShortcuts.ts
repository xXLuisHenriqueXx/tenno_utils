import { useEffect } from "react";
import type { DashboardView } from "@/stores/preferences.store";

export interface GlobalShortcutsHandlers {
  onToggleGameplay: () => void;
  onFocusSearch: () => void;
  onToggleCheatSheet: () => void;
  onToggleMute: () => void;
  onEscape: () => void;
  onSelectView?: (view: DashboardView) => void;
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest("[contenteditable='true']"));
}

/**
 * Registers global second-screen keyboard shortcuts:
 * - `1` / `2` / `3`: Switch primary dashboard views (Live / Endgame / Progress)
 * - `G`: Toggle Gameplay Mode
 * - `/`: Focus global quick search
 * - `?`: Toggle Quick Cheat Sheet modal
 * - `M`: Toggle alert sound mute
 * - `Esc`: Close open modals/drawers or clear active search
 *
 * Strictly ignores character shortcuts while focus is inside editable inputs.
 */
export function useGlobalShortcuts(handlers: GlobalShortcutsHandlers): void {
  const {
    onToggleGameplay,
    onFocusSearch,
    onToggleCheatSheet,
    onToggleMute,
    onEscape,
    onSelectView,
  } = handlers;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Escape") {
        onEscape();
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      if (onSelectView) {
        if (event.key === "1") {
          event.preventDefault();
          onSelectView("live");
          return;
        }
        if (event.key === "2") {
          event.preventDefault();
          onSelectView("endgame");
          return;
        }
        if (event.key === "3") {
          event.preventDefault();
          onSelectView("progress");
          return;
        }
      }

      const lower = event.key.toLowerCase();

      if (lower === "g") {
        event.preventDefault();
        onToggleGameplay();
        return;
      }

      if (event.key === "/") {
        event.preventDefault();
        onFocusSearch();
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        onToggleCheatSheet();
        return;
      }

      if (lower === "m") {
        event.preventDefault();
        onToggleMute();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    onToggleGameplay,
    onFocusSearch,
    onToggleCheatSheet,
    onToggleMute,
    onEscape,
    onSelectView,
  ]);
}
