import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

interface ClockBucket {
  intervalMs: number;
  currentNow: number;
  intervalId: ReturnType<typeof setInterval> | null;
  listeners: Set<Listener>;
  handleVisibilityChange: () => void;
}

const buckets = new Map<number, ClockBucket>();

function normalizeInterval(intervalMs: number): number {
  if (!Number.isFinite(intervalMs) || intervalMs < 250) {
    return 1000;
  }
  return Math.round(intervalMs);
}

function emitBucket(bucket: ClockBucket) {
  bucket.currentNow = Date.now();
  for (const listener of bucket.listeners) {
    listener();
  }
}

function startBucket(bucket: ClockBucket) {
  if (bucket.intervalId !== null || bucket.listeners.size === 0) return;
  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    return;
  }
  bucket.intervalId = globalThis.setInterval(
    () => emitBucket(bucket),
    bucket.intervalMs,
  );
}

function stopBucket(bucket: ClockBucket) {
  if (bucket.intervalId !== null) {
    globalThis.clearInterval(bucket.intervalId);
    bucket.intervalId = null;
  }
}

function getOrCreateBucket(intervalMs: number): ClockBucket {
  const key = normalizeInterval(intervalMs);
  const existing = buckets.get(key);
  if (existing) return existing;

  const bucket: ClockBucket = {
    intervalMs: key,
    currentNow: Date.now(),
    intervalId: null,
    listeners: new Set(),
    handleVisibilityChange: () => {
      if (typeof document === "undefined") return;
      if (document.visibilityState === "visible") {
        emitBucket(bucket);
        startBucket(bucket);
      } else {
        stopBucket(bucket);
      }
    },
  };

  buckets.set(key, bucket);
  return bucket;
}

/**
 * Shared client-side clock keyed by `intervalMs`.
 * Multiple components sharing the same interval reuse a single timer and
 * pause automatically when the browser tab is hidden, avoiding unnecessary
 * re-renders higher in the React tree.
 */
export function useNow(intervalMs = 1000): number {
  const normalized = normalizeInterval(intervalMs);

  const subscribe = useCallback(
    (listener: Listener) => {
      const bucket = getOrCreateBucket(normalized);
      const wasEmpty = bucket.listeners.size === 0;
      bucket.listeners.add(listener);

      if (wasEmpty) {
        bucket.currentNow = Date.now();
        startBucket(bucket);
        if (typeof document !== "undefined") {
          document.addEventListener(
            "visibilitychange",
            bucket.handleVisibilityChange,
          );
        }
      }

      return () => {
        bucket.listeners.delete(listener);
        if (bucket.listeners.size === 0) {
          stopBucket(bucket);
          if (typeof document !== "undefined") {
            document.removeEventListener(
              "visibilitychange",
              bucket.handleVisibilityChange,
            );
          }
          buckets.delete(normalized);
        }
      };
    },
    [normalized],
  );

  const getSnapshot = useCallback(
    () => getOrCreateBucket(normalized).currentNow,
    [normalized],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
