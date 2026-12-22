import { hashPassword } from "@/lib/password";
import type {
  Enrollment,
  LearnerActivity,
  LearnerEventType,
  LearnerRecord,
  Module,
  Track,
} from "@/lib/types";

export const PREVIEW_LEARNER_PASSWORD = "LearnHub123";

const SAMPLE_LEARNERS: Array<{
  id: string;
  name: string;
  email: string;
  monthsAgo: number;
  dayOffset: number;
  status?: "ACTIVE" | "SUSPENDED";
  paid?: boolean;
  activityDaysAgo: number[];
}> = [
  { id: "lrn-01", name: "Aisha Rahman", email: "aisha.rahman@example.com", monthsAgo: 11, dayOffset: 4, activityDaysAgo: [210, 140, 40, 12, 2] },
  { id: "lrn-02", name: "Kenji Nakamura", email: "kenji.nakamura@example.com", monthsAgo: 10, dayOffset: 12, activityDaysAgo: [180, 90, 27, 6] },
  { id: "lrn-03", name: "Mei Ling Chan", email: "meiling.chan@example.com", monthsAgo: 9, dayOffset: 2, paid: true, activityDaysAgo: [160, 70, 20, 3, 0] },
  { id: "lrn-04", name: "Diego Alvarez", email: "diego.alvarez@example.com", monthsAgo: 8, dayOffset: 18, activityDaysAgo: [150, 55, 13] },
  { id: "lrn-05", name: "Priya Shah", email: "priya.shah@example.com", monthsAgo: 8, dayOffset: 3, activityDaysAgo: [120, 44, 9, 1] },
  { id: "lrn-06", name: "Hannah Brooks", email: "hannah.brooks@example.com", monthsAgo: 7, dayOffset: 21, status: "SUSPENDED", activityDaysAgo: [100, 48] },
  { id: "lrn-07", name: "Wei Chen", email: "wei.chen@example.com", monthsAgo: 6, dayOffset: 8, paid: true, activityDaysAgo: [95, 33, 14, 4] },
  { id: "lrn-08", name: "Sofia Martins", email: "sofia.martins@example.com", monthsAgo: 6, dayOffset: 1, activityDaysAgo: [88, 29, 8] },
  { id: "lrn-09", name: "Omar Haddad", email: "omar.haddad@example.com", monthsAgo: 5, dayOffset: 16, activityDaysAgo: [70, 25, 11, 2] },
  { id: "lrn-10", name: "Grace Liu", email: "grace.liu@example.com", monthsAgo: 5, dayOffset: 5, activityDaysAgo: [64, 18, 5, 0] },
  { id: "lrn-11", name: "Noah Williams", email: "noah.williams@example.com", monthsAgo: 4, dayOffset: 11, paid: true, activityDaysAgo: [50, 22, 7] },
  { id: "lrn-12", name: "Fatima Al-Sayed", email: "fatima.alsayed@example.com", monthsAgo: 4, dayOffset: 2, activityDaysAgo: [47, 16, 3] },
  { id: "lrn-13", name: "Lucas Meyer", email: "lucas.meyer@example.com", monthsAgo: 3, dayOffset: 19, activityDaysAgo: [40, 21, 10, 1] },
  { id: "lrn-14", name: "Hana Suzuki", email: "hana.suzuki@example.com", monthsAgo: 3, dayOffset: 6, activityDaysAgo: [36, 15, 6] },
  { id: "lrn-15", name: "Ibrahim Musa", email: "ibrahim.musa@example.com", monthsAgo: 2, dayOffset: 14, activityDaysAgo: [28, 13, 4] },
  { id: "lrn-16", name: "Chloe Dubois", email: "chloe.dubois@example.com", monthsAgo: 2, dayOffset: 3, paid: true, activityDaysAgo: [26, 9, 2, 0] },
  { id: "lrn-17", name: "Arjun Patel", email: "arjun.patel@example.com", monthsAgo: 1, dayOffset: 20, activityDaysAgo: [20, 8, 1] },
  { id: "lrn-18", name: "Emily Zhang", email: "emily.zhang@example.com", monthsAgo: 1, dayOffset: 7, activityDaysAgo: [18, 5, 0] },
  { id: "lrn-19", name: "Mateo Rossi", email: "mateo.rossi@example.com", monthsAgo: 0, dayOffset: 18, activityDaysAgo: [12, 4] },
  { id: "lrn-20", name: "Yara Nasser", email: "yara.nasser@example.com", monthsAgo: 0, dayOffset: 9, paid: true, activityDaysAgo: [8, 2, 0] },
  { id: "lrn-21", name: "Jonas Berg", email: "jonas.berg@example.com", monthsAgo: 0, dayOffset: 4, activityDaysAgo: [3, 0] },
  { id: "lrn-22", name: "Linh Tran", email: "linh.tran@example.com", monthsAgo: 0, dayOffset: 1, activityDaysAgo: [1, 0] },
];

function daysAgo(now: Date, days: number, hour = 10): Date {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date;
}

function monthsAgoDate(now: Date, monthsAgo: number, dayOffset: number): Date {
  const date = new Date(now);
  date.setMonth(date.getMonth() - monthsAgo);
  date.setDate(Math.min(28, Math.max(1, dayOffset)));
  date.setHours(9, 30, 0, 0);
  if (date.getTime() > now.getTime()) {
    date.setDate(Math.max(1, now.getDate() - 1));
  }
  return date;
}

function activityId(learnerId: string, index: number): string {
  return `act-${learnerId}-${index}`;
}

function freeModules(track: Track): Module[] {
  return track.modules.filter((mod) => mod.accessType !== "PAID");
}

function paidModules(track: Track): Module[] {
  return track.modules.filter((mod) => mod.accessType === "PAID");
}

export function createSeedLearnerData(
  tracks: Track[],
  now = new Date(),
): {
  learners: LearnerRecord[];
  enrollments: Enrollment[];
  activities: LearnerActivity[];
} {
  const passwordHash = hashPassword(PREVIEW_LEARNER_PASSWORD);
  const learners: LearnerRecord[] = [];
  const enrollments: Enrollment[] = [];
  const activities: LearnerActivity[] = [];

  for (const sample of SAMPLE_LEARNERS) {
    const createdAt = monthsAgoDate(now, sample.monthsAgo, sample.dayOffset);
    const lastActiveDays = Math.min(...sample.activityDaysAgo);
    const lastActiveAt = daysAgo(now, lastActiveDays, 16);
    learners.push({
      id: sample.id,
      name: sample.name,
      email: sample.email,
      passwordHash,
      status: sample.status ?? "ACTIVE",
      createdAt: createdAt.toISOString(),
      lastActiveAt: lastActiveAt.toISOString(),
    });

    for (const track of tracks) {
      for (const mod of freeModules(track)) {
        enrollments.push({
          id: `enr-${sample.id}-${mod.id}`,
          learnerId: sample.id,
          moduleId: mod.id,
          trackId: track.id,
          grantedBy: "SELF_FREE",
          createdAt: createdAt.toISOString(),
        });
      }
      if (sample.paid) {
        const grantedAt = daysAgo(now, Math.max(1, lastActiveDays + 2), 11).toISOString();
        const paid = paidModules(track);
        const grantAll = sample.id === "lrn-03" || sample.id === "lrn-16";
        const selected = grantAll ? paid : paid.slice(0, 1);
        for (const mod of selected) {
          enrollments.push({
            id: `enr-${sample.id}-${mod.id}`,
            learnerId: sample.id,
            moduleId: mod.id,
            trackId: track.id,
            grantedBy: "ADMIN",
            createdAt: grantedAt,
          });
        }
      }
    }

    let index = 0;
    const pushEvent = (eventType: LearnerEventType, at: Date, trackId: string | null) => {
      activities.push({
        id: activityId(sample.id, index),
        learnerId: sample.id,
        eventType,
        trackId,
        createdAt: at.toISOString(),
      });
      index += 1;
    };

    pushEvent("REGISTERED", createdAt, null);
    pushEvent("LOGIN", createdAt, null);
    for (const days of sample.activityDaysAgo) {
      const at = daysAgo(now, days, 11 + (index % 5));
      if (at.getTime() < createdAt.getTime()) continue;
      pushEvent("LOGIN", at, null);
      tracks.forEach((track, trackIndex) => {
        if (trackIndex > 0 && days > 28 && !sample.paid) return;
        pushEvent("LESSON_VIEW", new Date(at.getTime() + (20 + trackIndex * 15) * 60_000), track.id);
        if (days % 2 === 0) {
          pushEvent("LESSON_COMPLETE", new Date(at.getTime() + (45 + trackIndex * 10) * 60_000), track.id);
        }
        if (days % 3 === 0) {
          pushEvent("LAB_PROGRESS", new Date(at.getTime() + (70 + trackIndex * 10) * 60_000), track.id);
        }
        if (days % 4 === 0) {
          pushEvent("QUIZ_SUBMIT", new Date(at.getTime() + (90 + trackIndex * 10) * 60_000), track.id);
        }
      });
    }
  }

  return { learners, enrollments, activities };
}
