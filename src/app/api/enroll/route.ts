import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureFreeEnrollment } from "@/lib/learner-service";
import { getTrackById } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) {
    return NextResponse.json({ ok: false, error: "unauthenticated" }, { status: 401 });
  }
  const body = (await request.json()) as { trackId?: string };
  const track = body.trackId ? await getTrackById(body.trackId) : null;
  if (!track) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (track.accessType !== "FREE") {
    return NextResponse.json({ ok: false, error: "paid_locked" }, { status: 403 });
  }
  await ensureFreeEnrollment(user.id, track);
  return NextResponse.json({ ok: true });
}
