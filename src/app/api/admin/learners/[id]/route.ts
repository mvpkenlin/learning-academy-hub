import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { grantTrackAccess } from "@/lib/learner-service";
import {
  deleteEnrollment,
  getLearnerById,
  listEnrollments,
  setLearnerStatus,
} from "@/lib/store";
import type { LearnerStatus } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await requireAdmin();
  const { id } = await context.params;
  const learner = await getLearnerById(id);
  if (!learner) return NextResponse.json({ ok: false }, { status: 404 });
  const enrollments = await listEnrollments(id);
  return NextResponse.json({ learner, enrollments });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await requireAdmin();
  const { id } = await context.params;
  const body = (await request.json()) as {
    status?: LearnerStatus;
    grantTrackId?: string;
    revokeTrackId?: string;
  };
  const learner = await getLearnerById(id);
  if (!learner) return NextResponse.json({ ok: false }, { status: 404 });

  if (body.status === "ACTIVE" || body.status === "SUSPENDED") {
    await setLearnerStatus(id, body.status);
  }
  if (body.grantTrackId) {
    const result = await grantTrackAccess({ learnerId: id, trackId: body.grantTrackId });
    if ("error" in result) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
  }
  if (body.revokeTrackId) {
    await deleteEnrollment(id, body.revokeTrackId);
  }

  const next = await getLearnerById(id);
  const enrollments = await listEnrollments(id);
  return NextResponse.json({ ok: true, learner: next, enrollments });
}
