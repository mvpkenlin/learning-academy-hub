/**
 * Phase 2 Auth.js hook.
 *
 * V1 uses a local preview learner so Ken can run the full app without identity
 * providers. In Phase 2, replace getCurrentUser() with Auth.js session lookup
 * for Microsoft, Google, and Microsoft Entra ID. Keep the returned shape stable
 * so progress, admin, and future forum features can switch over without a
 * schema rewrite.
 */

export type AppRole = "learner" | "admin";

export interface AppUser {
  id: string;
  name: string;
  email: string | null;
  role: AppRole;
  isAuthenticated: boolean;
  providersReady: Array<"microsoft" | "google" | "entra-id">;
}

export const LOCAL_PREVIEW_USER_ID = "local-preview-user";

export async function getCurrentUser(): Promise<AppUser> {
  return {
    id: LOCAL_PREVIEW_USER_ID,
    name: "Preview learner",
    email: null,
    role: "learner",
    isAuthenticated: false,
    providersReady: ["microsoft", "google", "entra-id"],
  };
}

export async function requireAdmin(): Promise<AppUser> {
  const user = await getCurrentUser();
  // Phase 1: admin UI is open for local content editing.
  // Phase 2: throw or redirect unless session.role === "admin".
  return { ...user, role: "admin" };
}
