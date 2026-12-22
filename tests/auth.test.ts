import { describe, expect, it } from "vitest";
import { hashPassword, isStrongEnoughPassword, verifyPassword } from "../src/lib/password";
import { createSessionToken, verifySessionToken } from "../src/lib/session";

describe("password hashing", () => {
  it("hashes with a unique salt and verifies the original password", () => {
    const first = hashPassword("LearnHub123");
    const second = hashPassword("LearnHub123");
    expect(first).not.toEqual(second);
    expect(first.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("LearnHub123", first)).toBe(true);
    expect(verifyPassword("wrong-password", first)).toBe(false);
  });

  it("rejects passwords shorter than 8 characters", () => {
    expect(isStrongEnoughPassword("short")).toBe(false);
    expect(isStrongEnoughPassword("LearnHub123")).toBe(true);
  });
});

describe("session tokens", () => {
  const secret = "test-session-secret";

  it("signs and verifies a learner session", () => {
    const now = Date.UTC(2026, 11, 22, 12, 0, 0);
    const token = createSessionToken("lrn-01", { now, secret, maxAgeSeconds: 60 });
    const payload = verifySessionToken(token, { now: now + 10_000, secret });
    expect(payload?.learnerId).toBe("lrn-01");
  });

  it("rejects tampered or expired tokens", () => {
    const now = Date.UTC(2026, 11, 22, 12, 0, 0);
    const token = createSessionToken("lrn-01", { now, secret, maxAgeSeconds: 60 });
    expect(verifySessionToken(`${token}x`, { now, secret })).toBeNull();
    expect(verifySessionToken(token, { now: now + 61_000, secret })).toBeNull();
    expect(verifySessionToken(token, { now, secret: "other-secret" })).toBeNull();
  });
});
