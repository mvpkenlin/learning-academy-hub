import type {
  Enrollment,
  Learner,
  Track,
  TrackAccessType,
} from "@/lib/types";

export type TrackAccessDecision =
  | { allowed: true; reason: "free" | "granted" }
  | { allowed: false; reason: "guest" | "paid_locked" | "suspended" };

export function isPaidTrack(track: Pick<Track, "accessType">): boolean {
  return track.accessType === "PAID";
}

export function findEnrollment(
  enrollments: Enrollment[],
  learnerId: string,
  trackId: string,
): Enrollment | undefined {
  return enrollments.find(
    (item) => item.learnerId === learnerId && item.trackId === trackId,
  );
}

export function decideTrackAccess(input: {
  track: Pick<Track, "id" | "accessType">;
  learner: Pick<Learner, "id" | "status"> | null;
  enrollments: Enrollment[];
}): TrackAccessDecision {
  const { track, learner, enrollments } = input;
  if (!learner) {
    return { allowed: false, reason: "guest" };
  }
  if (learner.status === "SUSPENDED") {
    return { allowed: false, reason: "suspended" };
  }
  const enrollment = findEnrollment(enrollments, learner.id, track.id);
  if (track.accessType === "FREE") {
    return { allowed: true, reason: "free" };
  }
  if (enrollment) {
    return { allowed: true, reason: "granted" };
  }
  return { allowed: false, reason: "paid_locked" };
}

export function canSelfEnroll(accessType: TrackAccessType): boolean {
  return accessType === "FREE";
}

export function grantEnrollment(input: {
  learnerId: string;
  trackId: string;
  grantedBy: Enrollment["grantedBy"];
  existing: Enrollment[];
  now?: Date;
}): Enrollment {
  const current = findEnrollment(input.existing, input.learnerId, input.trackId);
  if (current) return current;
  return {
    id: `enr-${input.learnerId}-${input.trackId}`,
    learnerId: input.learnerId,
    trackId: input.trackId,
    grantedBy: input.grantedBy,
    createdAt: (input.now ?? new Date()).toISOString(),
  };
}
