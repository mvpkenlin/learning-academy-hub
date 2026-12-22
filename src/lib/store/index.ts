import {
  fileAddActivity,
  fileClearBrandLogo,
  fileCreateLearner,
  fileDeleteEnrollment,
  fileDeleteTrackPaidEnrollments,
  fileDeleteTrack,
  fileGetBrandLogo,
  fileGetCatalog,
  fileGetLearnerByEmail,
  fileGetLearnerById,
  fileGetProgress,
  fileGetTrackBySlug,
  fileGetTracks,
  fileListActivities,
  fileListEnrollments,
  fileListLearners,
  fileSaveBrandLogo,
  fileSaveCatalog,
  fileSaveProgress,
  fileSetLearnerStatus,
  fileUpdateLearner,
  fileUpsertEnrollment,
  fileUpsertTrack,
} from "@/lib/store/file-store";
import { io } from "next/cache";
import type {
  Catalog,
  Enrollment,
  Learner,
  LearnerActivity,
  LearnerEventType,
  LearnerRecord,
  LearnerStatus,
  Module,
  Track,
  UserProgress,
} from "@/lib/types";

async function requestTime() {
  await io();
}

export function isLocalPreviewMode(): boolean {
  return !process.env.DATABASE_URL;
}

async function prismaApi() {
  return import("@/lib/store/prisma-store");
}

export async function getCatalog(): Promise<Catalog> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetCatalog();
  return (await prismaApi()).prismaGetCatalog();
}

export async function getTracks(): Promise<Track[]> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetTracks();
  return (await prismaApi()).prismaGetTracks();
}

export async function getTrackBySlug(slug: string): Promise<Track | null> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetTrackBySlug(slug);
  return (await prismaApi()).prismaGetTrackBySlug(slug);
}

export async function getTrackById(trackId: string): Promise<Track | null> {
  const tracks = await getTracks();
  return tracks.find((track) => track.id === trackId) ?? null;
}

export async function getModuleById(
  moduleId: string,
): Promise<{ track: Track; module: Module } | null> {
  const tracks = await getTracks();
  for (const track of tracks) {
    const found = track.modules.find((mod) => mod.id === moduleId);
    if (found) return { track, module: found };
  }
  return null;
}

export async function getProgress(userId: string): Promise<UserProgress> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetProgress(userId);
  return (await prismaApi()).prismaGetProgress(userId);
}

export async function saveProgress(progress: UserProgress): Promise<void> {
  if (isLocalPreviewMode()) return fileSaveProgress(progress);
  return (await prismaApi()).prismaSaveProgress(progress);
}

export async function upsertTrack(track: Track): Promise<void> {
  if (isLocalPreviewMode()) return fileUpsertTrack(track);
  return (await prismaApi()).prismaUpsertTrack(track);
}

export async function deleteTrack(trackId: string): Promise<void> {
  if (isLocalPreviewMode()) return fileDeleteTrack(trackId);
  return (await prismaApi()).prismaDeleteTrack(trackId);
}

export async function saveCatalog(catalog: Catalog): Promise<void> {
  if (isLocalPreviewMode()) return fileSaveCatalog(catalog);
  return (await prismaApi()).prismaReplaceCatalog(catalog);
}

export async function getBrandLogo(): Promise<string | null> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetBrandLogo();
  return (await prismaApi()).prismaGetBrandLogo();
}

export async function saveBrandLogo(dataUrl: string): Promise<void> {
  if (isLocalPreviewMode()) return fileSaveBrandLogo(dataUrl);
  return (await prismaApi()).prismaSaveBrandLogo(dataUrl);
}

export async function clearBrandLogo(): Promise<void> {
  if (isLocalPreviewMode()) return fileClearBrandLogo();
  return (await prismaApi()).prismaClearBrandLogo();
}

export async function listLearners(): Promise<Learner[]> {
  await requestTime();
  if (isLocalPreviewMode()) return fileListLearners();
  return (await prismaApi()).prismaListLearners();
}

export async function getLearnerById(id: string): Promise<Learner | null> {
  await requestTime();
  if (isLocalPreviewMode()) return fileGetLearnerById(id);
  return (await prismaApi()).prismaGetLearnerById(id);
}

export async function getLearnerByEmail(email: string): Promise<LearnerRecord | null> {
  if (isLocalPreviewMode()) return fileGetLearnerByEmail(email);
  return (await prismaApi()).prismaGetLearnerByEmail(email);
}

export async function createLearner(record: LearnerRecord): Promise<Learner> {
  if (isLocalPreviewMode()) return fileCreateLearner(record);
  return (await prismaApi()).prismaCreateLearner(record);
}

export async function updateLearner(
  id: string,
  patch: Partial<Pick<LearnerRecord, "status" | "lastActiveAt" | "name">>,
): Promise<Learner | null> {
  if (isLocalPreviewMode()) return fileUpdateLearner(id, patch);
  return (await prismaApi()).prismaUpdateLearner(id, patch);
}

export async function setLearnerStatus(
  id: string,
  status: LearnerStatus,
): Promise<Learner | null> {
  if (isLocalPreviewMode()) return fileSetLearnerStatus(id, status);
  return (await prismaApi()).prismaSetLearnerStatus(id, status);
}

export async function listEnrollments(learnerId?: string): Promise<Enrollment[]> {
  await requestTime();
  if (isLocalPreviewMode()) return fileListEnrollments(learnerId);
  return (await prismaApi()).prismaListEnrollments(learnerId);
}

export async function upsertEnrollment(enrollment: Enrollment): Promise<Enrollment> {
  if (isLocalPreviewMode()) return fileUpsertEnrollment(enrollment);
  return (await prismaApi()).prismaUpsertEnrollment(enrollment);
}

export async function deleteEnrollment(learnerId: string, moduleId: string): Promise<void> {
  if (isLocalPreviewMode()) return fileDeleteEnrollment(learnerId, moduleId);
  return (await prismaApi()).prismaDeleteEnrollment(learnerId, moduleId);
}

export async function deleteTrackPaidEnrollments(
  learnerId: string,
  track: Track,
): Promise<void> {
  if (isLocalPreviewMode()) return fileDeleteTrackPaidEnrollments(learnerId, track);
  return (await prismaApi()).prismaDeleteTrackPaidEnrollments(learnerId, track);
}

export async function addActivity(activity: LearnerActivity): Promise<void> {
  if (isLocalPreviewMode()) return fileAddActivity(activity);
  return (await prismaApi()).prismaAddActivity(activity);
}

export async function listActivities(): Promise<LearnerActivity[]> {
  if (isLocalPreviewMode()) return fileListActivities();
  return (await prismaApi()).prismaListActivities();
}

export async function recordLearnerActivity(input: {
  learnerId: string;
  eventType: LearnerEventType;
  trackId?: string | null;
}): Promise<void> {
  const now = new Date().toISOString();
  await addActivity({
    id: `act-${input.learnerId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    learnerId: input.learnerId,
    eventType: input.eventType,
    trackId: input.trackId ?? null,
    createdAt: now,
  });
}

export function findModule(track: Track, moduleSlug: string) {
  return track.modules.find((mod) => mod.slug === moduleSlug) ?? null;
}

export function findLesson(track: Track, moduleSlug: string, lessonSlug: string) {
  const mod = findModule(track, moduleSlug);
  if (!mod) return { module: null, lesson: null };
  return {
    module: mod,
    lesson: mod.lessons.find((lesson) => lesson.slug === lessonSlug) ?? null,
  };
}
