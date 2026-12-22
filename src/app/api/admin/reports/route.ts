import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { computeLearnerReport } from "@/lib/reports";
import { getTracks, listActivities, listEnrollments, listLearners } from "@/lib/store";

export async function GET(request: Request) {
  await requireAdmin();
  const url = new URL(request.url);
  const [learners, enrollments, activities, tracks] = await Promise.all([
    listLearners(),
    listEnrollments(),
    listActivities(),
    getTracks(),
  ]);
  const report = computeLearnerReport({
    learners,
    enrollments,
    activities,
    tracks,
    query: {
      newStart: url.searchParams.get("newStart"),
      newEnd: url.searchParams.get("newEnd"),
      activePreset: url.searchParams.get("activePreset"),
      activeStart: url.searchParams.get("activeStart"),
      activeEnd: url.searchParams.get("activeEnd"),
    },
  });
  return NextResponse.json(report);
}
