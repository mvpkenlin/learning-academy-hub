import { NextResponse } from "next/server";
import { registerLearner } from "@/lib/learner-service";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  };
  const result = await registerLearner({
    name: body.name ?? "",
    email: body.email ?? "",
    password: body.password ?? "",
    confirmPassword: body.confirmPassword ?? "",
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
