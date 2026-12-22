import { decideModuleAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { ensureFreeEnrollment } from "@/lib/learner-service";
import { listEnrollments, recordLearnerActivity } from "@/lib/store";
import type { Module, Track } from "@/lib/types";

export async function resolveModuleGate(track: Track, mod: Module) {
  const user = await getCurrentUser();
  const enrollments = user.isAuthenticated ? await listEnrollments(user.id) : [];
  const decision = decideModuleAccess({
    module: mod,
    learner: user.isAuthenticated
      ? { id: user.id, status: user.status ?? "ACTIVE" }
      : null,
    enrollments,
  });

  if (decision.allowed && user.isAuthenticated && mod.accessType === "FREE") {
    await ensureFreeEnrollment(user.id, mod);
  }

  return { user, decision, track };
}

export async function recordLessonView(trackId: string) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) return;
  await recordLearnerActivity({
    learnerId: user.id,
    eventType: "LESSON_VIEW",
    trackId,
  });
}
