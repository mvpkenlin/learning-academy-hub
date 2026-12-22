import { io } from "next/cache";
import { cookies } from "next/headers";
import { getLearnerById } from "@/lib/store";
import {
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/session";
import type { LearnerStatus } from "@/lib/types";

/**
 * Learner session hook.
 *
 * Email/password registration writes a signed HTTP-only cookie. Phase 2 can
 * still swap this for Auth.js (Microsoft, Google, Entra ID) while keeping the
 * returned shape stable for progress, admin, and forum features.
 */

export type AppRole = "learner" | "admin";

export interface AppUser {
  id: string;
  name: string;
  email: string | null;
  role: AppRole;
  isAuthenticated: boolean;
  status: LearnerStatus | null;
  providersReady: Array<"microsoft" | "google" | "entra-id">;
}

export const GUEST_USER_ID = "guest";
export const LOCAL_PREVIEW_USER_ID = GUEST_USER_ID;

const guestUser: AppUser = {
  id: GUEST_USER_ID,
  name: "Guest",
  email: null,
  role: "learner",
  isAuthenticated: false,
  status: null,
  providersReady: ["microsoft", "google", "entra-id"],
};

export async function getCurrentUser(): Promise<AppUser> {
  const store = await cookies();
  await io();
  const token = store.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) return guestUser;
  const learner = await getLearnerById(session.learnerId);
  if (!learner || learner.status === "SUSPENDED") return guestUser;
  return {
    id: learner.id,
    name: learner.name,
    email: learner.email,
    role: "learner",
    isAuthenticated: true,
    status: learner.status,
    providersReady: ["microsoft", "google", "entra-id"],
  };
}

export async function requireAdmin(): Promise<AppUser> {
  const user = await getCurrentUser();
  // Phase 1: admin UI stays open for local content editing.
  return { ...user, role: "admin" };
}

export async function requireLearner(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) {
    throw new Error("UNAUTHENTICATED");
  }
  return user;
}
