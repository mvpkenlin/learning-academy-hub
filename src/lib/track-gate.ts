import { decideTrackAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { ensureFreeEnrollment } from "@/lib/learner-service";
import { listEnrollments, recordLearnerActivity } from "@/lib/store";
import type { Track } from "@/lib/types";

export async function resolveTrackGate(track: Track) {
  const user = await getCurrentUser();
  const enrollments = user.isAuthenticated ? await listEnrollments(user.id) : [];
  const decision = decideTrackAccess({
    track,
    learner: user.isAuthenticated
      ? { id: user.id, status: user.status ?? "ACTIVE" }
      : null,
    enrollments,
  });

  if (decision.allowed && user.isAuthenticated && track.accessType === "FREE") {
    await ensureFreeEnrollment(user.id, track);
  }

  return { user, decision };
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
