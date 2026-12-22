import { describe, expect, it } from "vitest";
import {
  computeLearnerReport,
  resolveActiveWindow,
  resolveNewLearnerWindow,
  toDateInputValue,
} from "../src/lib/reports";
import type { Enrollment, Learner, LearnerActivity, Track } from "../src/lib/types";
import { loc } from "../src/lib/types";

const now = new Date(2026, 11, 22, 15, 0, 0, 0);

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
      id: "free",
      slug: "free",
      title: loc("Free", "免費", "免费"),
      summary: loc("Free", "免費", "免费"),
      published: true,
      sortOrder: 1,
      accessType: "FREE",
      priceLabel: null,
      modules: [],
    },
    {
      id: "paid",
      slug: "paid",
      title: loc("Paid", "付費", "付费"),
      summary: loc("Paid", "付費", "付费"),
      published: true,
      sortOrder: 2,
      accessType: "PAID",
      priceLabel: "HK$1,800",
      modules: [],
    },
  ];
  const enrollments: Enrollment[] = [
    {
      id: "e1",
      learnerId: "a",
      trackId: "free",
      grantedBy: "SELF_FREE",
      createdAt: learners[0].createdAt,
    },
    {
      id: "e2",
      learnerId: "a",
      trackId: "paid",
      grantedBy: "ADMIN",
      createdAt: learners[0].createdAt,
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
    expect(report.freeEnrollments).toBe(1);
    expect(report.paidEnrollments).toBe(1);
    expect(report.tracks).toHaveLength(2);
  });
});
