/**
 * Synthesizes a subtle, low-volume two-tone notification chime using the native
 * Web Audio API. Fails silently in environments without AudioContext support.
 */
export function playAlertChime(muted = false): boolean {
  if (muted || typeof window === "undefined") return false;

  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const AudioCtx = win.AudioContext ?? win.webkitAudioContext;

  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (frequency: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.06, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    // Subtle Orokin harmonic fifth (A5 -> E6)
    playTone(880, 0, 0.14);
    playTone(1318.5, 0.11, 0.18);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 500);

    return true;
  } catch {
    return false;
  }
}
