import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProgress, saveProgress } from "@/lib/store";
import type { IntakeAnswers, PracticeAttempt } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);
  return NextResponse.json(progress);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);
  const body = (await request.json()) as {
    intake?: IntakeAnswers;
    completeLessonId?: string;
    labId?: string;
    checkpointId?: string;
    checked?: boolean;
    resetLabId?: string;
    practiceAttempt?: PracticeAttempt;
  };

  if (body.intake) {
    progress.intake = body.intake;
  }
  if (body.completeLessonId && !progress.completedLessonIds.includes(body.completeLessonId)) {
    progress.completedLessonIds.push(body.completeLessonId);
  }
  if (body.resetLabId) {
    progress.labCheckpoints[body.resetLabId] = [];
  }
  if (body.labId && body.checkpointId) {
    const current = new Set(progress.labCheckpoints[body.labId] ?? []);
    if (body.checked === false) current.delete(body.checkpointId);
    else current.add(body.checkpointId);
    progress.labCheckpoints[body.labId] = [...current];
  }
  if (body.practiceAttempt) {
    progress.practiceAttempts.push(body.practiceAttempt);
  }

  await saveProgress(progress);
  return NextResponse.json(progress);
}
