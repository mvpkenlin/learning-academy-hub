import {
  fileClearBrandLogo,
  fileDeleteTrack,
  fileGetBrandLogo,
  fileGetCatalog,
  fileGetProgress,
  fileGetTrackBySlug,
  fileGetTracks,
  fileSaveBrandLogo,
  fileSaveCatalog,
  fileSaveProgress,
  fileUpsertTrack,
} from "@/lib/store/file-store";
import type { Catalog, Track, UserProgress } from "@/lib/types";

export function isLocalPreviewMode(): boolean {
  return !process.env.DATABASE_URL;
}

async function prismaApi() {
  return import("@/lib/store/prisma-store");
}

export async function getCatalog(): Promise<Catalog> {
  if (isLocalPreviewMode()) return fileGetCatalog();
  return (await prismaApi()).prismaGetCatalog();
}

export async function getTracks(): Promise<Track[]> {
  if (isLocalPreviewMode()) return fileGetTracks();
  return (await prismaApi()).prismaGetTracks();
}

export async function getTrackBySlug(slug: string): Promise<Track | null> {
  if (isLocalPreviewMode()) return fileGetTrackBySlug(slug);
  return (await prismaApi()).prismaGetTrackBySlug(slug);
}

export async function getProgress(userId: string): Promise<UserProgress> {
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
