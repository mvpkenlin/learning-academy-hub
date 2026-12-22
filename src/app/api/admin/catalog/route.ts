import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCatalog, saveCatalog } from "@/lib/store";
import { sanitizeYoutubeUrl } from "@/lib/youtube";
import { normalizeTrackAccess, type Catalog, type Track } from "@/lib/types";

function sanitizeTrack(track: Track): Track {
  return {
    ...normalizeTrackAccess(track),
    modules: track.modules.map((mod) => ({
      ...mod,
      accessType: mod.accessType === "PAID" ? "PAID" : "FREE",
      priceLabel:
        mod.accessType === "PAID" && mod.priceLabel?.trim()
          ? mod.priceLabel.trim()
          : null,
      lessons: mod.lessons.map((lesson) => ({
        ...lesson,
        youtubeUrl: lesson.youtubeUrl ? sanitizeYoutubeUrl(lesson.youtubeUrl) : null,
      })),
    })),
  };
}

export async function GET() {
  await requireAdmin();
  const catalog = await getCatalog();
  return NextResponse.json(catalog);
}

export async function PUT(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as Catalog;
  if (!body?.tracks) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const catalog: Catalog = {
    tracks: body.tracks.map(sanitizeTrack),
    progress: body.progress ?? [],
  };
  const existing = await getCatalog();
  if (!catalog.progress.length) catalog.progress = existing.progress;
  await saveCatalog(catalog);
  return NextResponse.json({ ok: true });
}
