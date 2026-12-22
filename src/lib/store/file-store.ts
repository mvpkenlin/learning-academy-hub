import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSeedCatalog } from "@/lib/seed-content";
import { createSeedLearnerData } from "@/lib/seed-learners";
import {
  normalizeTrackAccess,
  type AcademyStore,
  type Catalog,
  type Enrollment,
  type Learner,
  type LearnerActivity,
  type LearnerRecord,
  type LearnerStatus,
  type Module,
  type Track,
  type UserProgress,
} from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");
const SETTINGS_PATH = path.join(DATA_DIR, "site-settings.json");

interface LocalSiteSettings {
  brandLogoDataUrl: string | null;
  updatedAt: string | null;
}

type LegacyEnrollment = Enrollment & { trackId?: string; moduleId?: string };

function toPublicLearner(record: LearnerRecord): Learner {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    status: record.status,
    createdAt: record.createdAt,
    lastActiveAt: record.lastActiveAt,
  };
}

function overlaySeedModuleAccess(raw: Track, seedTracks: Track[]): Track {
  const seed = seedTracks.find((item) => item.id === raw.id || item.slug === raw.slug);
  const normalized = normalizeTrackAccess(raw);
  if (!seed) return normalized;
  return {
    ...normalized,
    modules: normalized.modules.map((mod) => {
      const original = raw.modules.find((item) => item.id === mod.id);
      const seedMod = seed.modules.find((item) => item.id === mod.id || item.slug === mod.slug);
      if (!seedMod) return mod;
      if (original?.accessType === "FREE" || original?.accessType === "PAID") return mod;
      return {
        ...mod,
        accessType: seedMod.accessType,
        priceLabel: seedMod.priceLabel,
      };
    }),
  };
}

function mergeSeedTracks(tracks: Track[], seedTracks: Track[]): Track[] {
  const next = tracks.map((track) => overlaySeedModuleAccess(track, seedTracks));
  for (const seed of seedTracks) {
    if (!next.some((track) => track.id === seed.id || track.slug === seed.slug)) {
      next.push(structuredClone(seed));
    }
  }
  return next.sort((a, b) => a.sortOrder - b.sortOrder);
}

function migrateEnrollments(
  rawEnrollments: LegacyEnrollment[],
  tracks: Track[],
): Enrollment[] {
  const modulesByTrack = new Map(tracks.map((track) => [track.id, track.modules]));
  const moduleById = new Map<string, { track: Track; module: Module }>();
  for (const track of tracks) {
    for (const mod of track.modules) {
      moduleById.set(mod.id, { track, module: mod });
    }
  }

  const migrated: Enrollment[] = [];
  const seen = new Set<string>();
  const push = (enrollment: Enrollment) => {
    const key = `${enrollment.learnerId}:${enrollment.moduleId}`;
    if (seen.has(key)) return;
    seen.add(key);
    migrated.push(enrollment);
  };

  for (const item of rawEnrollments) {
    if (item.moduleId && moduleById.has(item.moduleId)) {
      const found = moduleById.get(item.moduleId)!;
      push({
        id: item.id || `enr-${item.learnerId}-${item.moduleId}`,
        learnerId: item.learnerId,
        moduleId: item.moduleId,
        trackId: item.trackId || found.track.id,
        grantedBy: item.grantedBy === "ADMIN" ? "ADMIN" : "SELF_FREE",
        createdAt: item.createdAt,
      });
      continue;
    }
    if (!item.trackId) continue;
    const modules = modulesByTrack.get(item.trackId) ?? [];
    for (const mod of modules) {
      if (item.grantedBy === "SELF_FREE" && mod.accessType === "PAID") continue;
      push({
        id: `enr-${item.learnerId}-${mod.id}`,
        learnerId: item.learnerId,
        moduleId: mod.id,
        trackId: item.trackId,
        grantedBy: item.grantedBy === "ADMIN" ? "ADMIN" : "SELF_FREE",
        createdAt: item.createdAt,
      });
    }
  }
  return migrated;
}

function createEmptyStore(): AcademyStore {
  const catalog = createSeedCatalog();
  const learners = createSeedLearnerData(catalog.tracks);
  return {
    ...catalog,
    tracks: catalog.tracks.map(normalizeTrackAccess),
    ...learners,
  };
}

function migrateStore(raw: Partial<AcademyStore> & Catalog): AcademyStore {
  const seed = createSeedCatalog();
  const tracks = mergeSeedTracks(raw.tracks ?? [], seed.tracks);
  const hasLearners = Array.isArray(raw.learners) && raw.learners.length > 0;
  const seeded = hasLearners ? null : createSeedLearnerData(tracks);
  const enrollments = hasLearners
    ? migrateEnrollments((raw.enrollments ?? []) as LegacyEnrollment[], tracks)
    : seeded!.enrollments;
  const enrolledModuleIds = new Set(enrollments.map((item) => item.moduleId));
  const missingSeedModules = tracks
    .flatMap((track) => track.modules)
    .some((mod) => seed.tracks.some((seedTrack) => seedTrack.modules.some((item) => item.id === mod.id)) && !enrolledModuleIds.has(mod.id));
  const nextEnrollments =
    hasLearners && missingSeedModules
      ? [
          ...enrollments,
          ...createSeedLearnerData(tracks).enrollments.filter(
            (item) =>
              !enrollments.some(
                (existing) =>
                  existing.learnerId === item.learnerId && existing.moduleId === item.moduleId,
              ),
          ),
        ]
      : enrollments;

  return {
    tracks,
    progress: raw.progress ?? [],
    learners: hasLearners ? raw.learners! : seeded!.learners,
    enrollments: nextEnrollments,
    activities: hasLearners ? (raw.activities ?? []) : seeded!.activities,
  };
}

async function persist(store: AcademyStore): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

async function ensureStore(): Promise<AcademyStore> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<AcademyStore> & Catalog;
    const migrated = migrateStore(parsed);
    const needsRewrite =
      !parsed.learners?.length ||
      parsed.tracks?.some((track) =>
        track.modules?.some((mod) => !mod.accessType),
      ) ||
      parsed.enrollments?.some((item) => !("moduleId" in item) || !item.moduleId) ||
      (parsed.tracks?.length ?? 0) < 3;
    if (needsRewrite) await persist(migrated);
    return migrated;
  } catch {
    const seed = createEmptyStore();
    await persist(seed);
    return seed;
  }
}

export async function fileGetCatalog(): Promise<Catalog> {
  const store = await ensureStore();
  return { tracks: store.tracks, progress: store.progress };
}

export async function fileSaveCatalog(catalog: Catalog): Promise<void> {
  const store = await ensureStore();
  store.tracks = catalog.tracks.map(normalizeTrackAccess);
  store.progress = catalog.progress;
  const moduleIds = new Set(store.tracks.flatMap((track) => track.modules.map((mod) => mod.id)));
  store.enrollments = store.enrollments.filter((item) => moduleIds.has(item.moduleId));
  await persist(store);
}

export async function fileGetTracks(): Promise<Track[]> {
  const store = await ensureStore();
  return store.tracks.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function fileGetTrackBySlug(slug: string): Promise<Track | null> {
  const store = await ensureStore();
  return store.tracks.find((track) => track.slug === slug) ?? null;
}

export async function fileGetProgress(userId: string): Promise<UserProgress> {
  const store = await ensureStore();
  const existing = store.progress.find((item) => item.userId === userId);
  if (existing) return existing;
  const created: UserProgress = {
    id: `progress-${userId}`,
    userId,
    trackId: store.tracks[0]?.id ?? null,
    intake: null,
    completedLessonIds: [],
    labCheckpoints: {},
    practiceAttempts: [],
  };
  store.progress.push(created);
  await persist(store);
  return created;
}

export async function fileSaveProgress(progress: UserProgress): Promise<void> {
  const store = await ensureStore();
  const index = store.progress.findIndex((item) => item.userId === progress.userId);
  if (index >= 0) store.progress[index] = progress;
  else store.progress.push(progress);
  await persist(store);
}

export async function fileUpsertTrack(track: Track): Promise<void> {
  const store = await ensureStore();
  const next = normalizeTrackAccess(track);
  const index = store.tracks.findIndex((item) => item.id === next.id);
  if (index >= 0) store.tracks[index] = next;
  else store.tracks.push(next);
  await persist(store);
}

export async function fileDeleteTrack(trackId: string): Promise<void> {
  const store = await ensureStore();
  store.tracks = store.tracks.filter((track) => track.id !== trackId);
  store.enrollments = store.enrollments.filter((item) => item.trackId !== trackId);
  await persist(store);
}

export async function fileListLearners(): Promise<Learner[]> {
  const store = await ensureStore();
  return store.learners
    .map(toPublicLearner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function fileGetLearnerById(id: string): Promise<Learner | null> {
  const store = await ensureStore();
  const record = store.learners.find((item) => item.id === id);
  return record ? toPublicLearner(record) : null;
}

export async function fileGetLearnerByEmail(email: string): Promise<LearnerRecord | null> {
  const store = await ensureStore();
  return (
    store.learners.find((item) => item.email.toLowerCase() === email.toLowerCase()) ?? null
  );
}

export async function fileCreateLearner(record: LearnerRecord): Promise<Learner> {
  const store = await ensureStore();
  store.learners.push(record);
  await persist(store);
  return toPublicLearner(record);
}

export async function fileUpdateLearner(
  id: string,
  patch: Partial<Pick<LearnerRecord, "status" | "lastActiveAt" | "name">>,
): Promise<Learner | null> {
  const store = await ensureStore();
  const index = store.learners.findIndex((item) => item.id === id);
  if (index < 0) return null;
  store.learners[index] = { ...store.learners[index], ...patch };
  await persist(store);
  return toPublicLearner(store.learners[index]);
}

export async function fileListEnrollments(learnerId?: string): Promise<Enrollment[]> {
  const store = await ensureStore();
  return learnerId
    ? store.enrollments.filter((item) => item.learnerId === learnerId)
    : store.enrollments;
}

export async function fileUpsertEnrollment(enrollment: Enrollment): Promise<Enrollment> {
  const store = await ensureStore();
  const index = store.enrollments.findIndex(
    (item) => item.learnerId === enrollment.learnerId && item.moduleId === enrollment.moduleId,
  );
  if (index >= 0) store.enrollments[index] = { ...store.enrollments[index], ...enrollment };
  else store.enrollments.push(enrollment);
  await persist(store);
  return enrollment;
}

export async function fileDeleteEnrollment(learnerId: string, moduleId: string): Promise<void> {
  const store = await ensureStore();
  store.enrollments = store.enrollments.filter(
    (item) => !(item.learnerId === learnerId && item.moduleId === moduleId),
  );
  await persist(store);
}

export async function fileDeleteTrackPaidEnrollments(
  learnerId: string,
  track: Track,
): Promise<void> {
  const paidIds = new Set(
    track.modules.filter((mod) => mod.accessType === "PAID").map((mod) => mod.id),
  );
  const store = await ensureStore();
  store.enrollments = store.enrollments.filter(
    (item) => !(item.learnerId === learnerId && paidIds.has(item.moduleId)),
  );
  await persist(store);
}

export async function fileAddActivity(activity: LearnerActivity): Promise<void> {
  const store = await ensureStore();
  store.activities.push(activity);
  const learner = store.learners.find((item) => item.id === activity.learnerId);
  if (learner) learner.lastActiveAt = activity.createdAt;
  await persist(store);
}

export async function fileListActivities(): Promise<LearnerActivity[]> {
  const store = await ensureStore();
  return store.activities;
}

export async function fileSetLearnerStatus(
  id: string,
  status: LearnerStatus,
): Promise<Learner | null> {
  return fileUpdateLearner(id, { status });
}

async function readSettings(): Promise<LocalSiteSettings> {
  try {
    const raw = await readFile(SETTINGS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalSiteSettings>;
    return {
      brandLogoDataUrl:
        typeof parsed.brandLogoDataUrl === "string" ? parsed.brandLogoDataUrl : null,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return { brandLogoDataUrl: null, updatedAt: null };
  }
}

async function persistSettings(settings: LocalSiteSettings): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(SETTINGS_PATH, JSON.stringify(settings, null, 2), "utf8");
}

export async function fileGetBrandLogo(): Promise<string | null> {
  const settings = await readSettings();
  return settings.brandLogoDataUrl;
}

export async function fileSaveBrandLogo(dataUrl: string): Promise<void> {
  await persistSettings({
    brandLogoDataUrl: dataUrl,
    updatedAt: new Date().toISOString(),
  });
}

export async function fileClearBrandLogo(): Promise<void> {
  await persistSettings({
    brandLogoDataUrl: null,
    updatedAt: new Date().toISOString(),
  });
}
