import { canSelfEnroll, decideModuleAccess, grantEnrollment, grantPaidModulesInTrack } from "@/lib/access";
import { hashPassword, isStrongEnoughPassword, verifyPassword } from "@/lib/password";
import {
  createLearner,
  deleteEnrollment,
  deleteTrackPaidEnrollments,
  getLearnerByEmail,
  getLearnerById,
  getModuleById,
  getTrackById,
  listEnrollments,
  recordLearnerActivity,
  updateLearner,
  upsertEnrollment,
} from "@/lib/store";
import type { Learner, Module, Track } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function registerLearner(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<{ learner: Learner } | { error: string; status: number }> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  if (!name) return { error: "name_required", status: 400 };
  if (!EMAIL_PATTERN.test(email)) return { error: "email_invalid", status: 400 };
  if (!isStrongEnoughPassword(input.password)) return { error: "password_short", status: 400 };
  if (input.password !== input.confirmPassword) return { error: "password_mismatch", status: 400 };
  const existing = await getLearnerByEmail(email);
  if (existing) return { error: "email_taken", status: 409 };

  const now = new Date().toISOString();
  const learner = await createLearner({
    id: `lrn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    email,
    passwordHash: hashPassword(input.password),
    status: "ACTIVE",
    createdAt: now,
    lastActiveAt: now,
  });
  await recordLearnerActivity({ learnerId: learner.id, eventType: "REGISTERED" });
  await recordLearnerActivity({ learnerId: learner.id, eventType: "LOGIN" });
  return { learner };
}

export async function loginLearner(input: {
  email: string;
  password: string;
}): Promise<{ learner: Learner } | { error: string; status: number }> {
  const email = normalizeEmail(input.email);
  const record = await getLearnerByEmail(email);
  if (!record || !verifyPassword(input.password, record.passwordHash)) {
    return { error: "invalid_credentials", status: 401 };
  }
  if (record.status === "SUSPENDED") {
    return { error: "suspended", status: 403 };
  }
  const now = new Date().toISOString();
  const learner = (await updateLearner(record.id, { lastActiveAt: now })) ?? {
    id: record.id,
    name: record.name,
    email: record.email,
    status: record.status,
    createdAt: record.createdAt,
    lastActiveAt: now,
  };
  await recordLearnerActivity({ learnerId: learner.id, eventType: "LOGIN" });
  return { learner };
}

export async function ensureFreeEnrollment(
  learnerId: string,
  track: Track,
  mod: Module,
): Promise<void> {
  if (!canSelfEnroll(mod.accessType)) return;
  const enrollments = await listEnrollments(learnerId);
  if (enrollments.some((item) => item.moduleId === mod.id)) return;
  await upsertEnrollment(
    grantEnrollment({
      learnerId,
      moduleId: mod.id,
      trackId: track.id,
      grantedBy: "SELF_FREE",
      existing: enrollments,
    }),
  );
}

export async function getModuleAccessForLearner(
  track: Track,
  mod: Module,
  learnerId: string | null,
) {
  const learner = learnerId ? await getLearnerById(learnerId) : null;
  const enrollments = learner ? await listEnrollments(learner.id) : [];
  return decideModuleAccess({ module: mod, learner, enrollments });
}

export async function grantModuleAccess(input: {
  learnerId: string;
  moduleId: string;
}): Promise<{ ok: true } | { error: string; status: number }> {
  const learner = await getLearnerById(input.learnerId);
  const found = await getModuleById(input.moduleId);
  if (!learner || !found) return { error: "not_found", status: 404 };
  const enrollments = await listEnrollments(learner.id);
  await upsertEnrollment(
    grantEnrollment({
      learnerId: learner.id,
      moduleId: found.module.id,
      trackId: found.track.id,
      grantedBy: found.module.accessType === "FREE" ? "SELF_FREE" : "ADMIN",
      existing: enrollments,
    }),
  );
  return { ok: true };
}

export async function revokeModuleAccess(input: {
  learnerId: string;
  moduleId: string;
}): Promise<{ ok: true } | { error: string; status: number }> {
  const learner = await getLearnerById(input.learnerId);
  const found = await getModuleById(input.moduleId);
  if (!learner || !found) return { error: "not_found", status: 404 };
  await deleteEnrollment(learner.id, found.module.id);
  return { ok: true };
}

export async function grantAllPaidModulesInTrack(input: {
  learnerId: string;
  trackId: string;
}): Promise<{ ok: true } | { error: string; status: number }> {
  const learner = await getLearnerById(input.learnerId);
  const track = await getTrackById(input.trackId);
  if (!learner || !track) return { error: "not_found", status: 404 };
  const enrollments = await listEnrollments(learner.id);
  const created = grantPaidModulesInTrack({
    learnerId: learner.id,
    track,
    existing: enrollments,
  });
  for (const enrollment of created) {
    await upsertEnrollment(enrollment);
  }
  return { ok: true };
}

export async function revokeAllPaidModulesInTrack(input: {
  learnerId: string;
  trackId: string;
}): Promise<{ ok: true } | { error: string; status: number }> {
  const learner = await getLearnerById(input.learnerId);
  const track = await getTrackById(input.trackId);
  if (!learner || !track) return { error: "not_found", status: 404 };
  await deleteTrackPaidEnrollments(learner.id, track);
  return { ok: true };
}
