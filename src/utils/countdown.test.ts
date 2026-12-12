import { describe, expect, it } from "vitest";
import { formatRelativeAge, getCountdown } from "./countdown";

describe("getCountdown", () => {
  const baseNow = new Date("2026-12-06T20:00:00.000Z").getTime();

  it("formats multi-day durations cleanly", () => {
    const expiry = "2026-12-09T02:15:30.000Z";
    const result = getCountdown(expiry, baseNow);

    expect(result.isValid).toBe(true);
    expect(result.isExpired).toBe(false);
    expect(result.days).toBe(2);
    expect(result.hours).toBe(6);
    expect(result.minutes).toBe(15);
    expect(result.urgency).toBe("normal");
    expect(result.formatted).toBe("2d 6h 15m");
  });

  it("formats hours, minutes, and seconds for sub-day timers", () => {
    const expiry = "2026-12-06T21:12:45.000Z";
    const withSec = getCountdown(expiry, baseNow);
    const withoutSec = getCountdown(expiry, baseNow, { showSeconds: false });

    expect(withSec.urgency).toBe("normal");
    expect(withSec.formatted).toBe("1h 12m 45s");
    expect(withoutSec.formatted).toBe("1h 12m");
  });

  it("marks timers <= 30m as soon and <= 10m as critical", () => {
    const soon = getCountdown("2026-12-06T20:20:00.000Z", baseNow);
    const critical = getCountdown("2026-12-06T20:05:10.000Z", baseNow);

    expect(soon.urgency).toBe("soon");
    expect(soon.formatted).toBe("20m 0s");
    expect(critical.urgency).toBe("critical");
    expect(critical.formatted).toBe("5m 10s");
  });

  it("handles expired timestamps", () => {
    const expired = getCountdown("2026-12-06T19:59:59.000Z", baseNow, {
      expiredLabel: "Expirado",
    });

    expect(expired.isValid).toBe(true);
    expect(expired.isExpired).toBe(true);
    expect(expired.urgency).toBe("expired");
    expect(expired.formatted).toBe("Expirado");
  });

  it("rejects missing, invalid, or sentinel dates", () => {
    expect(getCountdown(undefined, baseNow).urgency).toBe("unknown");
    expect(getCountdown("not-a-date", baseNow).urgency).toBe("unknown");
    expect(getCountdown("+275760-09-13T00:00:00.000Z", baseNow).urgency).toBe(
      "unknown",
    );
  });
});

describe("formatRelativeAge", () => {
  const now = 1_700_000_000_000;

  it("formats Portuguese and English relative times", () => {
    expect(formatRelativeAge(0, now, "pt")).toBe("Aguardando dados...");
    expect(formatRelativeAge(now - 2_000, now, "pt")).toBe("Atualizado agora");
    expect(formatRelativeAge(now - 25_000, now, "pt")).toBe("Atualizado há 25s");
    expect(formatRelativeAge(now - 180_000, now, "pt")).toBe("Atualizado há 3m");

    expect(formatRelativeAge(now - 2_000, now, "en")).toBe("Updated just now");
    expect(formatRelativeAge(now - 25_000, now, "en")).toBe("Updated 25s ago");
    expect(formatRelativeAge(now - 7_200_000, now, "en")).toBe("Updated 2h ago");
  });
});
