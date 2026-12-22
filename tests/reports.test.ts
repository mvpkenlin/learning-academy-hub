import { describe, expect, it } from "vitest";
import {
  computeLearnerReport,
  resolveActiveWindow,
  resolveNewLearnerWindow,
  toDateInputValue,
} from "../src/lib/reports";
import { createSeedCatalog } from "../src/lib/seed-content";
import { createSeedLearnerData } from "../src/lib/seed-learners";
import type { Enrollment, Learner, LearnerActivity, Module, Track } from "../src/lib/types";
import { loc } from "../src/lib/types";

const now = new Date(2026, 11, 22, 15, 0, 0, 0);

function emptyModule(
  id: string,
  trackId: string,
  accessType: Module["accessType"],
): Module {
  return {
    id,
    trackId,
    slug: id,
    title: loc(id, id, id),
    summary: loc(id, id, id),
    sortOrder: 1,
    accessType,
    priceLabel: accessType === "PAID" ? "HK$800" : null,
    lessons: [],
    lab: null,
    questions: [],
  };
}

describe("active user date windows", () => {
  it("calculates every requested preset", () => {
    expect(toDateInputValue(resolveActiveWindow("7d", now).start)).toBe("2026-12-16");
    expect(toDateInputValue(resolveActiveWindow("14d", now).start)).toBe("2026-12-09");
    expect(toDateInputValue(resolveActiveWindow("28d", now).start)).toBe("2026-11-25");
    expect(toDateInputValue(resolveActiveWindow("this_month", now).start)).toBe("2026-12-01");
    expect(toDateInputValue(resolveActiveWindow("last_month", now).start)).toBe("2026-11-01");
    expect(toDateInputValue(resolveActiveWindow("last_month", now).end)).toBe("2026-11-30");
    expect(toDateInputValue(resolveActiveWindow("last_3m", now).start)).toBe("2026-09-22");
    expect(toDateInputValue(resolveActiveWindow("last_6m", now).start)).toBe("2026-06-22");
    expect(toDateInputValue(resolveActiveWindow("this_year", now).start)).toBe("2026-01-01");
    const custom = resolveActiveWindow("custom", now, "2026-10-01", "2026-10-15");
    expect(toDateInputValue(custom.start)).toBe("2026-10-01");
    expect(toDateInputValue(custom.end)).toBe("2026-10-15");
  });

  it("filters new learners with an explicit start and end date", () => {
    const window = resolveNewLearnerWindow(now, "2026-12-01", "2026-12-10");
    expect(toDateInputValue(window.start)).toBe("2026-12-01");
    expect(toDateInputValue(window.end)).toBe("2026-12-10");
  });
});

describe("learner report aggregation", () => {
  const learners: Learner[] = [
    {
      id: "a",
      name: "A",
      email: "a@example.com",
      status: "ACTIVE",
      createdAt: new Date(2026, 11, 20, 9).toISOString(),
      lastActiveAt: new Date(2026, 11, 21, 9).toISOString(),
    },
    {
      id: "b",
      name: "B",
      email: "b@example.com",
      status: "ACTIVE",
      createdAt: new Date(2026, 10, 2, 9).toISOString(),
      lastActiveAt: new Date(2026, 10, 3, 9).toISOString(),
    },
  ];
  const tracks: Track[] = [
    {
      id: "practical",
      slug: "practical-ai-skills",
      title: loc("Practical AI Skills", "實用 AI 技能", "实用 AI 技能"),
      summary: loc("Practical", "實用", "实用"),
      published: true,
      sortOrder: 1,
      modules: [
        emptyModule("mod-1", "practical", "FREE"),
        emptyModule("mod-3", "practical", "PAID"),
      ],
    },
    {
      id: "ai-901",
      slug: "ai-901",
      title: loc("AI-901", "AI-901", "AI-901"),
      summary: loc("AI-901", "AI-901", "AI-901"),
      published: true,
      sortOrder: 2,
      modules: [
        emptyModule("mod-ai901-1", "ai-901", "FREE"),
        emptyModule("mod-ai901-2", "ai-901", "PAID"),
      ],
    },
    {
      id: "ai-103",
      slug: "ai-103",
      title: loc("AI-103", "AI-103", "AI-103"),
      summary: loc("AI-103", "AI-103", "AI-103"),
      published: true,
      sortOrder: 3,
      modules: [
        emptyModule("mod-ai103-1", "ai-103", "FREE"),
        emptyModule("mod-ai103-2", "ai-103", "PAID"),
      ],
    },
  ];
  const enrollments: Enrollment[] = [
    {
      id: "e1",
      learnerId: "a",
      moduleId: "mod-1",
      grantedBy: "SELF_FREE",
      createdAt: learners[0].createdAt,
    },
    {
      id: "e2",
      learnerId: "a",
      moduleId: "mod-3",
      grantedBy: "ADMIN",
      createdAt: learners[0].createdAt,
    },
    {
      id: "e3",
      learnerId: "a",
      moduleId: "mod-ai901-1",
      grantedBy: "SELF_FREE",
      createdAt: learners[0].createdAt,
    },
    {
      id: "e4",
      learnerId: "b",
      moduleId: "mod-ai103-1",
      grantedBy: "SELF_FREE",
      createdAt: learners[1].createdAt,
    },
  ];
  const activities: LearnerActivity[] = [
    {
      id: "act1",
      learnerId: "a",
      eventType: "LOGIN",
      trackId: null,
      createdAt: new Date(2026, 11, 21, 10).toISOString(),
    },
    {
      id: "act2",
      learnerId: "a",
      eventType: "LESSON_VIEW",
      trackId: "practical",
      createdAt: new Date(2026, 11, 21, 11).toISOString(),
    },
    {
      id: "act3",
      learnerId: "b",
      eventType: "LOGIN",
      trackId: null,
      createdAt: new Date(2026, 10, 3, 10).toISOString(),
    },
  ];

  it("counts total, new, and active learners for the selected windows", () => {
    const report = computeLearnerReport({
      learners,
      enrollments,
      activities,
      tracks,
      query: {
        now,
        newStart: "2026-12-01",
        newEnd: "2026-12-22",
        activePreset: "7d",
      },
    });
    expect(report.totalLearners).toBe(2);
    expect(report.newLearners).toBe(1);
    expect(report.activeLearners).toBe(1);
    expect(report.freeEnrollments).toBe(3);
    expect(report.paidEnrollments).toBe(1);
    expect(report.tracks).toHaveLength(3);
    expect(report.tracks.map((row) => row.slug)).toEqual([
      "practical-ai-skills",
      "ai-901",
      "ai-103",
    ]);
    expect(report.tracks[0]?.accessSummary).toEqual({
      kind: "FREEMIUM",
      freeCount: 1,
      paidCount: 1,
    });
    expect(report.tracks[0]?.enrolledLearners).toBe(1);
    expect(report.tracks[0]?.activeLearners).toBe(1);
  });

  it("aggregates seeded preview learners across all 3 tracks", () => {
    const catalog = createSeedCatalog();
    const seed = createSeedLearnerData(catalog.tracks, now);
    const report = computeLearnerReport({
      learners: seed.learners,
      enrollments: seed.enrollments,
      activities: seed.activities,
      tracks: catalog.tracks,
      query: { now, activePreset: "28d" },
    });
    expect(catalog.tracks.map((track) => track.slug)).toEqual([
      "practical-ai-skills",
      "ai-901",
      "ai-103",
    ]);
    expect(report.tracks).toHaveLength(3);
    expect(report.freeEnrollments).toBeGreaterThan(0);
    expect(report.paidEnrollments).toBeGreaterThan(0);
    expect(report.tracks.every((row) => row.enrolledLearners > 0)).toBe(true);
  });
});
