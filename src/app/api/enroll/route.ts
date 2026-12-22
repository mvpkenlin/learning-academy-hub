import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureFreeEnrollment } from "@/lib/learner-service";
import { getModuleById } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) {
    return NextResponse.json({ ok: false, error: "unauthenticated" }, { status: 401 });
  }
  const body = (await request.json()) as { moduleId?: string };
  const found = body.moduleId ? await getModuleById(body.moduleId) : null;
  if (!found) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (found.module.accessType !== "FREE") {
    return NextResponse.json({ ok: false, error: "paid_locked" }, { status: 403 });
  }
  await ensureFreeEnrollment(user.id, found.track, found.module);
  return NextResponse.json({ ok: true });
}
