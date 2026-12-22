import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSeedCatalog } from "@/lib/seed-content";
import type { Catalog, Track, UserProgress } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");
const SETTINGS_PATH = path.join(DATA_DIR, "site-settings.json");

interface LocalSiteSettings {
  brandLogoDataUrl: string | null;
  updatedAt: string | null;
}

async function ensureStore(): Promise<Catalog> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    return JSON.parse(raw) as Catalog;
  } catch {
    const seed = createSeedCatalog();
    await persist(seed);
    return seed;
  }
}

async function persist(catalog: Catalog): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(catalog, null, 2), "utf8");
}

export async function fileGetCatalog(): Promise<Catalog> {
  return ensureStore();
}

export async function fileSaveCatalog(catalog: Catalog): Promise<void> {
  await persist(catalog);
}

export async function fileGetTracks(): Promise<Track[]> {
  const catalog = await ensureStore();
  return catalog.tracks.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function fileGetTrackBySlug(slug: string): Promise<Track | null> {
  const catalog = await ensureStore();
  return catalog.tracks.find((track) => track.slug === slug) ?? null;
}

export async function fileGetProgress(userId: string): Promise<UserProgress> {
  const catalog = await ensureStore();
  const existing = catalog.progress.find((item) => item.userId === userId);
  if (existing) return existing;
  const created: UserProgress = {
    id: `progress-${userId}`,
    userId,
    trackId: catalog.tracks[0]?.id ?? null,
    intake: null,
    completedLessonIds: [],
    labCheckpoints: {},
    practiceAttempts: [],
  };
  catalog.progress.push(created);
  await persist(catalog);
  return created;
}

export async function fileSaveProgress(progress: UserProgress): Promise<void> {
  const catalog = await ensureStore();
  const index = catalog.progress.findIndex((item) => item.userId === progress.userId);
  if (index >= 0) catalog.progress[index] = progress;
  else catalog.progress.push(progress);
  await persist(catalog);
}

export async function fileUpsertTrack(track: Track): Promise<void> {
  const catalog = await ensureStore();
  const index = catalog.tracks.findIndex((item) => item.id === track.id);
  if (index >= 0) catalog.tracks[index] = track;
  else catalog.tracks.push(track);
  await persist(catalog);
}

export async function fileDeleteTrack(trackId: string): Promise<void> {
  const catalog = await ensureStore();
  catalog.tracks = catalog.tracks.filter((track) => track.id !== trackId);
  await persist(catalog);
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
