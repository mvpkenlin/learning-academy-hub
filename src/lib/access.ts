import type {
  Enrollment,
  Learner,
  Module,
  ModuleAccessType,
  Track,
} from "@/lib/types";

export type ModuleAccessDecision =
  | { allowed: true; reason: "free" | "granted" }
  | { allowed: false; reason: "guest" | "paid_locked" | "suspended" };

export type TrackAccessKind = "FREE" | "FREEMIUM" | "PAID";

export interface TrackAccessSummary {
  kind: TrackAccessKind;
  freeCount: number;
  paidCount: number;
  moduleCount: number;
}

export function isPaidModule(mod: Pick<Module, "accessType">): boolean {
  return mod.accessType === "PAID";
}

export function summarizeTrackAccess(
  track: Pick<Track, "modules"> | Array<Pick<Module, "accessType">>,
): TrackAccessSummary {
  const modules = Array.isArray(track) ? track : track.modules;
  const paidCount = modules.filter((mod) => mod.accessType === "PAID").length;
  const freeCount = modules.length - paidCount;
  const kind: TrackAccessKind =
    modules.length === 0 || paidCount === 0
      ? "FREE"
      : freeCount === 0
        ? "PAID"
        : "FREEMIUM";
  return { kind, freeCount, paidCount, moduleCount: modules.length };
}

export function findEnrollment(
  enrollments: Enrollment[],
  learnerId: string,
  moduleId: string,
): Enrollment | undefined {
  return enrollments.find(
    (item) => item.learnerId === learnerId && item.moduleId === moduleId,
  );
}

export function decideModuleAccess(input: {
  module: Pick<Module, "id" | "accessType">;
  learner: Pick<Learner, "id" | "status"> | null;
  enrollments: Enrollment[];
}): ModuleAccessDecision {
  const { module, learner, enrollments } = input;
  if (!learner) {
    return { allowed: false, reason: "guest" };
  }
  if (learner.status === "SUSPENDED") {
    return { allowed: false, reason: "suspended" };
  }
  if (module.accessType === "FREE") {
    return { allowed: true, reason: "free" };
  }
  if (findEnrollment(enrollments, learner.id, module.id)) {
    return { allowed: true, reason: "granted" };
  }
  return { allowed: false, reason: "paid_locked" };
}

export function canSelfEnroll(accessType: ModuleAccessType): boolean {
  return accessType === "FREE";
}

export function grantEnrollment(input: {
  learnerId: string;
  moduleId: string;
  trackId: string;
  grantedBy: Enrollment["grantedBy"];
  existing: Enrollment[];
  now?: Date;
}): Enrollment {
  const current = findEnrollment(input.existing, input.learnerId, input.moduleId);
  if (current) return current;
  return {
    id: `enr-${input.learnerId}-${input.moduleId}`,
    learnerId: input.learnerId,
    moduleId: input.moduleId,
    trackId: input.trackId,
    grantedBy: input.grantedBy,
    createdAt: (input.now ?? new Date()).toISOString(),
  };
}

export function paidModulesInTrack(track: Pick<Track, "modules">): Module[] {
  return track.modules.filter((mod) => mod.accessType === "PAID");
}

export function grantPaidModulesInTrack(input: {
  learnerId: string;
  track: Track;
  existing: Enrollment[];
  now?: Date;
}): Enrollment[] {
  const next = [...input.existing];
  const created: Enrollment[] = [];
  for (const mod of paidModulesInTrack(input.track)) {
    const enrollment = grantEnrollment({
      learnerId: input.learnerId,
      moduleId: mod.id,
      trackId: input.track.id,
      grantedBy: "ADMIN",
      existing: next,
      now: input.now,
    });
    if (!findEnrollment(input.existing, input.learnerId, mod.id)) {
      created.push(enrollment);
    }
    if (!findEnrollment(next, input.learnerId, mod.id)) {
      next.push(enrollment);
    }
  }
  return created;
}
