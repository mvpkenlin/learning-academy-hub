import type {
  Enrollment,
  Learner,
  Module,
  ModuleAccessType,
  Track,
  TrackAccessKind,
} from "@/lib/types";

export type ModuleAccessDecision =
  | { allowed: true; reason: "free" | "granted" }
  | { allowed: false; reason: "guest" | "paid_locked" | "suspended" };

export interface TrackAccessSummary {
  kind: TrackAccessKind;
  freeCount: number;
  paidCount: number;
}

export function isPaidModule(mod: Pick<Module, "accessType">): boolean {
  return mod.accessType === "PAID";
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
  const enrollment = findEnrollment(enrollments, learner.id, module.id);
  if (module.accessType === "FREE") {
    return { allowed: true, reason: "free" };
  }
  if (enrollment) {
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
    grantedBy: input.grantedBy,
    createdAt: (input.now ?? new Date()).toISOString(),
  };
}

export function paidModulesInTrack(track: Pick<Track, "modules">): Module[] {
  return track.modules.filter((mod) => mod.accessType === "PAID");
}

export function grantPaidModulesInTrack(input: {
  learnerId: string;
  track: Pick<Track, "modules">;
  existing: Enrollment[];
  now?: Date;
}): Enrollment[] {
  const next = [...input.existing];
  const created: Enrollment[] = [];
  for (const mod of paidModulesInTrack(input.track)) {
    const enrollment = grantEnrollment({
      learnerId: input.learnerId,
      moduleId: mod.id,
      grantedBy: "ADMIN",
      existing: next,
      now: input.now,
    });
    if (!findEnrollment(input.existing, input.learnerId, mod.id)) {
      next.push(enrollment);
      created.push(enrollment);
    }
  }
  return created;
}

export function deriveTrackAccessSummary(
  modules: Array<Pick<Module, "accessType">>,
): TrackAccessSummary {
  const freeCount = modules.filter((mod) => mod.accessType !== "PAID").length;
  const paidCount = modules.filter((mod) => mod.accessType === "PAID").length;
  const kind: TrackAccessKind =
    paidCount === 0 ? "FREE" : freeCount === 0 ? "PAID" : "FREEMIUM";
  return { kind, freeCount, paidCount };
}

export function formatTrackAccessSummary(
  summary: TrackAccessSummary,
  labels: {
    free: string;
    paid: string;
    freemium: string;
    freePaidCounts: string;
  },
): string {
  if (summary.kind === "FREE") return labels.free;
  if (summary.kind === "PAID") return labels.paid;
  return labels.freePaidCounts
    .replace("{free}", String(summary.freeCount))
    .replace("{paid}", String(summary.paidCount));
}
