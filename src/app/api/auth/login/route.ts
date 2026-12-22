import { NextResponse } from "next/server";
import { loginLearner } from "@/lib/learner-service";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string };
  const result = await loginLearner({
    email: body.email ?? "",
    password: body.password ?? "",
  });
  if ("error" in result) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }
  const response = NextResponse.json({ ok: true, learner: result.learner });
  response.cookies.set(
    SESSION_COOKIE,
    createSessionToken(result.learner.id),
    sessionCookieOptions(),
  );
  return response;
}
