import { describe, expect, it } from "vitest";
import { decideTrackAccess, grantEnrollment } from "../src/lib/access";
import type { Enrollment } from "../src/lib/types";

describe("free vs paid track access", () => {
  const learner = { id: "lrn-01", status: "ACTIVE" as const };

  it("lets a signed-in learner open a free track", () => {
    const decision = decideTrackAccess({
      track: { id: "track-practical-ai", accessType: "FREE" },
      learner,
      enrollments: [],
    });
    expect(decision).toEqual({ allowed: true, reason: "free" });
  });

  it("asks guests to sign in and locks paid tracks until an admin grant", () => {
    expect(
      decideTrackAccess({
        track: { id: "track-ai-leadership", accessType: "PAID" },
        learner: null,
        enrollments: [],
      }),
    ).toEqual({ allowed: false, reason: "guest" });

    expect(
      decideTrackAccess({
        track: { id: "track-ai-leadership", accessType: "PAID" },
        learner,
        enrollments: [],
      }),
    ).toEqual({ allowed: false, reason: "paid_locked" });
  });

  it("opens a paid track after an admin enrollment grant", () => {
    const granted = grantEnrollment({
      learnerId: learner.id,
      trackId: "track-ai-leadership",
      grantedBy: "ADMIN",
      existing: [] as Enrollment[],
      now: new Date("2026-12-22T00:00:00.000Z"),
    });
    const decision = decideTrackAccess({
      track: { id: "track-ai-leadership", accessType: "PAID" },
      learner,
      enrollments: [granted],
    });
    expect(granted.grantedBy).toBe("ADMIN");
    expect(decision).toEqual({ allowed: true, reason: "granted" });
  });
});
