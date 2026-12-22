import { describe, expect, it } from "vitest";
import { summarizeTrackAccess } from "../src/lib/access";
import { createSeedCatalog } from "../src/lib/seed-content";
import { createSeedLearnerData } from "../src/lib/seed-learners";

describe("seeded catalog", () => {
  it("ships three tracks with module-level free and paid access", () => {
    const catalog = createSeedCatalog();
    expect(catalog.tracks.map((track) => track.slug)).toEqual([
      "practical-ai-skills",
      "ai-901",
      "ai-103",
    ]);

    const practical = catalog.tracks[0];
    expect(practical.modules.slice(0, 2).every((mod) => mod.accessType === "FREE")).toBe(true);
    expect(practical.modules.slice(2).every((mod) => mod.accessType === "PAID")).toBe(true);
    expect(summarizeTrackAccess(practical)).toMatchObject({
      kind: "FREEMIUM",
      freeCount: 2,
      paidCount: 3,
    });

    for (const track of catalog.tracks.slice(1)) {
      expect(track.modules).toHaveLength(4);
      expect(track.modules[0].accessType).toBe("FREE");
      expect(track.modules.slice(1).every((mod) => mod.accessType === "PAID")).toBe(true);
      for (const mod of track.modules) {
        expect(mod.lessons.length).toBeGreaterThanOrEqual(2);
        expect(mod.lab).not.toBeNull();
        expect(mod.questions.length).toBeGreaterThanOrEqual(3);
        expect(mod.title["zh-Hant"]).toBeTruthy();
        expect(mod.title["zh-Hans"]).toBeTruthy();
      }
    }
  });

  it("seeds module-level enrollments and activity across all tracks", () => {
    const catalog = createSeedCatalog();
    const seed = createSeedLearnerData(catalog.tracks, new Date("2026-12-22T12:00:00.000Z"));
    expect(seed.learners.length).toBeGreaterThan(10);
    expect(seed.enrollments.some((item) => item.grantedBy === "SELF_FREE")).toBe(true);
    expect(seed.enrollments.some((item) => item.grantedBy === "ADMIN")).toBe(true);
    for (const track of catalog.tracks) {
      expect(seed.enrollments.some((item) => item.trackId === track.id)).toBe(true);
      expect(seed.activities.some((item) => item.trackId === track.id)).toBe(true);
    }
  });
});
