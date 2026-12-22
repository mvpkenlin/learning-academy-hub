import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "lah_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;
export const DEV_SESSION_SECRET = "learning-academy-hub-dev-session-secret";

export interface SessionPayload {
  learnerId: string;
  exp: number;
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || DEV_SESSION_SECRET;
}

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(
  learnerId: string,
  options?: { now?: number; maxAgeSeconds?: number; secret?: string },
): string {
  const now = options?.now ?? Date.now();
  const maxAgeSeconds = options?.maxAgeSeconds ?? SESSION_MAX_AGE_SECONDS;
  const payload: SessionPayload = {
    learnerId,
    exp: now + maxAgeSeconds * 1000,
  };
  const encoded = encode(JSON.stringify(payload));
  const signature = sign(encoded, options?.secret ?? getSessionSecret());
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  options?: { now?: number; secret?: string },
): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded, options?.secret ?? getSessionSecret());
  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(actualBuf, expectedBuf)) return null;
  try {
    const payload = JSON.parse(decode(encoded)) as SessionPayload;
    if (!payload?.learnerId || typeof payload.exp !== "number") return null;
    if (payload.exp <= (options?.now ?? Date.now())) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}
