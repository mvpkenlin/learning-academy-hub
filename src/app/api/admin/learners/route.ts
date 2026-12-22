import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listActivities, listEnrollments, listLearners } from "@/lib/store";

export async function GET() {
  await requireAdmin();
  const [learners, enrollments, activities] = await Promise.all([
    listLearners(),
    listEnrollments(),
    listActivities(),
  ]);
  const cutoff = Date.now() - 28 * 24 * 60 * 60 * 1000;
  const activeIds = new Set(
    activities
      .filter((event) => new Date(event.createdAt).getTime() >= cutoff)
      .map((event) => event.learnerId),
  );
  return NextResponse.json({
    learners,
    enrollments,
    kpis: {
      totalLearners: learners.length,
      active28d: learners.filter((learner) => activeIds.has(learner.id)).length,
      paidEnrollments: enrollments.filter((item) => item.grantedBy === "ADMIN").length,
    },
  });
}
