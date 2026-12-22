import { describe, expect, it } from "vitest";
import {
  decideModuleAccess,
  grantEnrollment,
  grantPaidModulesInTrack,
  summarizeTrackAccess,
} from "../src/lib/access";
import type { Enrollment, Track } from "../src/lib/types";
import { loc } from "../src/lib/types";

function sampleTrack(): Track {
  return {
    id: "track-practical-ai",
    slug: "practical-ai-skills",
    title: loc("Practical AI Skills", "實用 AI 技能", "实用 AI 技能"),
    summary: loc("Summary", "摘要", "摘要"),
    published: true,
    sortOrder: 1,
    modules: [
      {
        id: "mod-1",
        trackId: "track-practical-ai",
        slug: "free-one",
        title: loc("Free one", "免費一", "免费一"),
        summary: loc("Free", "免費", "免费"),
        sortOrder: 1,
        accessType: "FREE",
        priceLabel: null,
        lessons: [],
        lab: null,
        questions: [],
      },
      {
        id: "mod-2",
        trackId: "track-practical-ai",
        slug: "free-two",
        title: loc("Free two", "免費二", "免费二"),
        summary: loc("Free", "免費", "免费"),
        sortOrder: 2,
        accessType: "FREE",
        priceLabel: null,
        lessons: [],
        lab: null,
        questions: [],
      },
      {
        id: "mod-3",
        trackId: "track-practical-ai",
        slug: "paid-one",
        title: loc("Paid one", "付費一", "付费一"),
        summary: loc("Paid", "付費", "付费"),
        sortOrder: 3,
        accessType: "PAID",
        priceLabel: "HK$400",
        lessons: [],
        lab: null,
        questions: [],
      },
      {
        id: "mod-4",
        trackId: "track-practical-ai",
        slug: "paid-two",
        title: loc("Paid two", "付費二", "付费二"),
        summary: loc("Paid", "付費", "付费"),
        sortOrder: 4,
        accessType: "PAID",
        priceLabel: "HK$400",
        lessons: [],
        lab: null,
        questions: [],
      },
    ],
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
      trackId: "track-practical-ai",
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

  it("grants every paid module in a track", () => {
    const created = grantPaidModulesInTrack({
      learnerId: learner.id,
      track: sampleTrack(),
      existing: [],
      now: new Date("2026-12-22T00:00:00.000Z"),
    });
    expect(created.map((item) => item.moduleId).sort()).toEqual(["mod-3", "mod-4"]);
    expect(created.every((item) => item.grantedBy === "ADMIN")).toBe(true);
  });
});

describe("derived track pricing summary", () => {
  it("summarises free, freemium, and paid tracks from modules", () => {
    expect(summarizeTrackAccess(sampleTrack())).toEqual({
      kind: "FREEMIUM",
      freeCount: 2,
      paidCount: 2,
      moduleCount: 4,
    });
    expect(
      summarizeTrackAccess([
        { accessType: "FREE" },
        { accessType: "FREE" },
      ]),
    ).toMatchObject({ kind: "FREE", freeCount: 2, paidCount: 0 });
    expect(summarizeTrackAccess([{ accessType: "PAID" }])).toMatchObject({
      kind: "PAID",
      freeCount: 0,
      paidCount: 1,
    });
  });
});
