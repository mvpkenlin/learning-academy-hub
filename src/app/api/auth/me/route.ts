import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listEnrollments } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  const enrollments = user.isAuthenticated ? await listEnrollments(user.id) : [];
  return NextResponse.json({ user, enrollments });
}
