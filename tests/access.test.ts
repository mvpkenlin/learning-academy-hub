import { describe, expect, it } from "vitest";
import {
  decideModuleAccess,
  deriveTrackAccessSummary,
  formatTrackAccessSummary,
  grantEnrollment,
  grantPaidModulesInTrack,
} from "../src/lib/access";
import type { Enrollment, Module, Track } from "../src/lib/types";
import { loc } from "../src/lib/types";

function sampleModule(id: string, accessType: Module["accessType"]): Module {
  return {
    id,
    trackId: "track-practical-ai",
    slug: id,
    title: loc(id, id, id),
    summary: loc(id, id, id),
    sortOrder: 1,
    accessType,
    priceLabel: accessType === "PAID" ? "HK$480" : null,
    lessons: [],
    lab: null,
    questions: [],
  };
}

describe("module-level free vs paid access", () => {
  const learner = { id: "lrn-01", status: "ACTIVE" as const };

  it("lets a signed-in learner open a free module", () => {
    const decision = decideModuleAccess({
      module: { id: "mod-1", accessType: "FREE" },
      learner,
      enrollments: [],
    });
    expect(decision).toEqual({ allowed: true, reason: "free" });
  });

  it("asks guests to sign in and locks paid modules until an admin grant", () => {
    expect(
      decideModuleAccess({
        module: { id: "mod-3", accessType: "PAID" },
        learner: null,
        enrollments: [],
      }),
    ).toEqual({ allowed: false, reason: "guest" });

    expect(
      decideModuleAccess({
        module: { id: "mod-3", accessType: "PAID" },
        learner,
        enrollments: [],
      }),
    ).toEqual({ allowed: false, reason: "paid_locked" });
  });

  it("opens a paid module after an admin enrollment grant", () => {
    const granted = grantEnrollment({
      learnerId: learner.id,
      moduleId: "mod-3",
      grantedBy: "ADMIN",
      existing: [] as Enrollment[],
      now: new Date("2026-12-22T00:00:00.000Z"),
    });
    const decision = decideModuleAccess({
      module: { id: "mod-3", accessType: "PAID" },
      learner,
      enrollments: [granted],
    });
    expect(granted.grantedBy).toBe("ADMIN");
    expect(granted.moduleId).toBe("mod-3");
    expect(decision).toEqual({ allowed: true, reason: "granted" });
  });

  it("grants every paid module in a track in one action", () => {
    const track: Pick<Track, "modules"> = {
      modules: [
        sampleModule("mod-1", "FREE"),
        sampleModule("mod-2", "FREE"),
        sampleModule("mod-3", "PAID"),
        sampleModule("mod-4", "PAID"),
      ],
    };
    const created = grantPaidModulesInTrack({
      learnerId: learner.id,
      track,
      existing: [],
      now: new Date("2026-12-22T00:00:00.000Z"),
    });
    expect(created.map((item) => item.moduleId).sort()).toEqual(["mod-3", "mod-4"]);
    expect(created.every((item) => item.grantedBy === "ADMIN")).toBe(true);
  });
});

describe("derived track pricing summary", () => {
  it("labels all-free, freemium, and all-paid tracks from module access", () => {
    expect(deriveTrackAccessSummary([{ accessType: "FREE" }, { accessType: "FREE" }])).toEqual({
      kind: "FREE",
      freeCount: 2,
      paidCount: 0,
    });
    expect(
      deriveTrackAccessSummary([
        { accessType: "FREE" },
        { accessType: "FREE" },
        { accessType: "PAID" },
        { accessType: "PAID" },
        { accessType: "PAID" },
      ]),
    ).toEqual({ kind: "FREEMIUM", freeCount: 2, paidCount: 3 });
    expect(deriveTrackAccessSummary([{ accessType: "PAID" }])).toEqual({
      kind: "PAID",
      freeCount: 0,
      paidCount: 1,
    });
    expect(
      formatTrackAccessSummary(
        { kind: "FREEMIUM", freeCount: 2, paidCount: 3 },
        {
          free: "Free",
          paid: "Paid",
          freemium: "Freemium",
          freePaidCounts: "{free} Free · {paid} Paid",
        },
      ),
    ).toBe("2 Free · 3 Paid");
  });
});
