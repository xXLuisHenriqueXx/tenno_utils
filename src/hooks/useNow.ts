import { useSyncExternalStore } from "react";

type Listener = () => void;

let currentNow = Date.now();
let intervalId: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<Listener>();

function emitNow() {
  currentNow = Date.now();
  for (const listener of listeners) {
    listener();
  }
}

function handleVisibilityChange() {
  if (typeof document === "undefined") return;
  if (document.visibilityState === "visible") {
    emitNow();
    startClock();
  } else {
    stopClock();
  }
}

function startClock() {
  if (intervalId !== null || listeners.size === 0) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return;
  }
  intervalId = globalThis.setInterval(emitNow, 1000);
}

function stopClock() {
  if (intervalId !== null) {
    globalThis.clearInterval(intervalId);
    intervalId = null;
  }
}

function subscribe(listener: Listener): () => void {
  const wasEmpty = listeners.size === 0;
  listeners.add(listener);

  if (wasEmpty) {
    currentNow = Date.now();
    startClock();
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopClock();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    }
  };
}

function getSnapshot(): number {
  return currentNow;
}

/**
 * Shared 1-second clock powered by a single module-level interval.
 * Automatically pauses when the browser tab is hidden and syncs on return.
 */
export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
