import { PrismaClient } from "@prisma/client";
import { BRAND_LOGO_SETTING_KEY } from "@/lib/branding";
import { createSeedCatalog } from "@/lib/seed-content";
import type {
  Catalog,
  Lab,
  Lesson,
  LocalizedText,
  Question,
  Track,
  UserProgress,
} from "@/lib/types";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function emptyLoc(): LocalizedText {
  return { en: "", "zh-Hant": "", "zh-Hans": "" };
}

async function ensureSeeded(): Promise<void> {
  const prisma = getPrisma();
  const count = await prisma.track.count();
  if (count > 0) return;
  const seed = createSeedCatalog();
  await writeCatalog(seed);
}

function mapLesson(row: {
  id: string;
  moduleId: string;
  slug: string;
  titleJson: string;
  summaryJson: string;
  youtubeUrl: string | null;
  durationLabel: string;
  takeawaysJson: string;
  timestampsJson: string;
  readingNotesJson: string;
  sortOrder: number;
}): Lesson {
  return {
    id: row.id,
    moduleId: row.moduleId,
    slug: row.slug,
    title: parseJson(row.titleJson, emptyLoc()),
    summary: parseJson(row.summaryJson, emptyLoc()),
    youtubeUrl: row.youtubeUrl,
    durationLabel: row.durationLabel,
    takeaways: parseJson(row.takeawaysJson, []),
    timestamps: parseJson(row.timestampsJson, []),
    readingNotes: parseJson(row.readingNotesJson, emptyLoc()),
    sortOrder: row.sortOrder,
  };
}

function mapLab(row: {
  id: string;
  moduleId: string;
  titleJson: string;
  summaryJson: string;
  sandboxUrl: string | null;
  sandboxLabelJson: string | null;
  stepsJson: string;
}): Lab {
  return {
    id: row.id,
    moduleId: row.moduleId,
    title: parseJson(row.titleJson, emptyLoc()),
    summary: parseJson(row.summaryJson, emptyLoc()),
    sandboxUrl: row.sandboxUrl,
    sandboxLabel: row.sandboxLabelJson
      ? parseJson(row.sandboxLabelJson, emptyLoc())
      : null,
    steps: parseJson(row.stepsJson, []),
  };
}

function mapQuestion(row: {
  id: string;
  moduleId: string;
  promptJson: string;
  optionsJson: string;
  correctIndex: number;
  explanationJson: string;
  topicTagsJson: string;
  sortOrder: number;
}): Question {
  return {
    id: row.id,
    moduleId: row.moduleId,
    prompt: parseJson(row.promptJson, emptyLoc()),
    options: parseJson(row.optionsJson, []),
    correctIndex: row.correctIndex,
    explanation: parseJson(row.explanationJson, emptyLoc()),
    topicTags: parseJson(row.topicTagsJson, []),
    sortOrder: row.sortOrder,
  };
}

async function readTracks(): Promise<Track[]> {
  const prisma = getPrisma();
  const rows = await prisma.track.findMany({
    include: {
      modules: {
        include: { lessons: true, lab: true, questions: true },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  return rows.map((track) => ({
    id: track.id,
    slug: track.slug,
    title: parseJson(track.titleJson, emptyLoc()),
    summary: parseJson(track.summaryJson, emptyLoc()),
    published: track.published,
    sortOrder: track.sortOrder,
    modules: track.modules.map((mod) => ({
      id: mod.id,
      trackId: mod.trackId,
      slug: mod.slug,
      title: parseJson(mod.titleJson, emptyLoc()),
      summary: parseJson(mod.summaryJson, emptyLoc()),
      sortOrder: mod.sortOrder,
      lessons: mod.lessons
        .map(mapLesson)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      lab: mod.lab ? mapLab(mod.lab) : null,
      questions: mod.questions
        .map(mapQuestion)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    })),
  }));
}

async function writeCatalog(catalog: Catalog): Promise<void> {
  const prisma = getPrisma();
  await prisma.$transaction(async (tx) => {
    await tx.forumPost.deleteMany();
    await tx.forumThread.deleteMany();
    await tx.question.deleteMany();
    await tx.lab.deleteMany();
    await tx.lesson.deleteMany();
    await tx.module.deleteMany();
    await tx.track.deleteMany();

    for (const track of catalog.tracks) {
      await tx.track.create({
        data: {
          id: track.id,
          slug: track.slug,
          titleJson: JSON.stringify(track.title),
          summaryJson: JSON.stringify(track.summary),
          published: track.published,
          sortOrder: track.sortOrder,
        },
      });
      for (const mod of track.modules) {
        await tx.module.create({
          data: {
            id: mod.id,
            trackId: track.id,
            slug: mod.slug,
            titleJson: JSON.stringify(mod.title),
            summaryJson: JSON.stringify(mod.summary),
            sortOrder: mod.sortOrder,
          },
        });
        for (const lesson of mod.lessons) {
          await tx.lesson.create({
            data: {
              id: lesson.id,
              moduleId: mod.id,
              slug: lesson.slug,
              titleJson: JSON.stringify(lesson.title),
              summaryJson: JSON.stringify(lesson.summary),
              youtubeUrl: lesson.youtubeUrl,
              durationLabel: lesson.durationLabel,
              takeawaysJson: JSON.stringify(lesson.takeaways),
              timestampsJson: JSON.stringify(lesson.timestamps),
              readingNotesJson: JSON.stringify(lesson.readingNotes),
              sortOrder: lesson.sortOrder,
            },
          });
        }
        if (mod.lab) {
          await tx.lab.create({
            data: {
              id: mod.lab.id,
              moduleId: mod.id,
              titleJson: JSON.stringify(mod.lab.title),
              summaryJson: JSON.stringify(mod.lab.summary),
              sandboxUrl: mod.lab.sandboxUrl,
              sandboxLabelJson: mod.lab.sandboxLabel
                ? JSON.stringify(mod.lab.sandboxLabel)
                : null,
              stepsJson: JSON.stringify(mod.lab.steps),
            },
          });
        }
        for (const question of mod.questions) {
          await tx.question.create({
            data: {
              id: question.id,
              moduleId: mod.id,
              promptJson: JSON.stringify(question.prompt),
              optionsJson: JSON.stringify(question.options),
              correctIndex: question.correctIndex,
              explanationJson: JSON.stringify(question.explanation),
              topicTagsJson: JSON.stringify(question.topicTags),
              sortOrder: question.sortOrder,
            },
          });
        }
      }
    }
  });

  for (const progress of catalog.progress) {
    await prisma.userProgress.upsert({
      where: { userId: progress.userId },
      update: {
        trackId: progress.trackId,
        intakeJson: progress.intake ? JSON.stringify(progress.intake) : null,
        completedLessonIdsJson: JSON.stringify(progress.completedLessonIds),
        labCheckpointsJson: JSON.stringify(progress.labCheckpoints),
        practiceAttemptsJson: JSON.stringify(progress.practiceAttempts),
      },
      create: {
        id: progress.id,
        userId: progress.userId,
        trackId: progress.trackId,
        intakeJson: progress.intake ? JSON.stringify(progress.intake) : null,
        completedLessonIdsJson: JSON.stringify(progress.completedLessonIds),
        labCheckpointsJson: JSON.stringify(progress.labCheckpoints),
        practiceAttemptsJson: JSON.stringify(progress.practiceAttempts),
      },
    });
  }
}

export async function prismaGetCatalog(): Promise<Catalog> {
  await ensureSeeded();
  const prisma = getPrisma();
  const tracks = await readTracks();
  const progressRows = await prisma.userProgress.findMany();
  return {
    tracks,
    progress: progressRows.map((row) => ({
      id: row.id,
      userId: row.userId,
      trackId: row.trackId,
      intake: row.intakeJson ? parseJson(row.intakeJson, null) : null,
      completedLessonIds: parseJson(row.completedLessonIdsJson, []),
      labCheckpoints: parseJson(row.labCheckpointsJson, {}),
      practiceAttempts: parseJson(row.practiceAttemptsJson, []),
    })),
  };
}

export async function prismaGetTracks(): Promise<Track[]> {
  await ensureSeeded();
  return readTracks();
}

export async function prismaGetTrackBySlug(slug: string): Promise<Track | null> {
  const tracks = await prismaGetTracks();
  return tracks.find((track) => track.slug === slug) ?? null;
}

export async function prismaGetProgress(userId: string): Promise<UserProgress> {
  await ensureSeeded();
  const prisma = getPrisma();
  const row = await prisma.userProgress.findUnique({ where: { userId } });
  if (row) {
    return {
      id: row.id,
      userId: row.userId,
      trackId: row.trackId,
      intake: row.intakeJson ? parseJson(row.intakeJson, null) : null,
      completedLessonIds: parseJson(row.completedLessonIdsJson, []),
      labCheckpoints: parseJson(row.labCheckpointsJson, {}),
      practiceAttempts: parseJson(row.practiceAttemptsJson, []),
    };
  }
  const created: UserProgress = {
    id: `progress-${userId}`,
    userId,
    trackId: null,
    intake: null,
    completedLessonIds: [],
    labCheckpoints: {},
    practiceAttempts: [],
  };
  await prismaSaveProgress(created);
  return created;
}

export async function prismaSaveProgress(progress: UserProgress): Promise<void> {
  const prisma = getPrisma();
  await prisma.userProgress.upsert({
    where: { userId: progress.userId },
    update: {
      trackId: progress.trackId,
      intakeJson: progress.intake ? JSON.stringify(progress.intake) : null,
      completedLessonIdsJson: JSON.stringify(progress.completedLessonIds),
      labCheckpointsJson: JSON.stringify(progress.labCheckpoints),
      practiceAttemptsJson: JSON.stringify(progress.practiceAttempts),
    },
    create: {
      id: progress.id,
      userId: progress.userId,
      trackId: progress.trackId,
      intakeJson: progress.intake ? JSON.stringify(progress.intake) : null,
      completedLessonIdsJson: JSON.stringify(progress.completedLessonIds),
      labCheckpointsJson: JSON.stringify(progress.labCheckpoints),
      practiceAttemptsJson: JSON.stringify(progress.practiceAttempts),
    },
  });
}

export async function prismaUpsertTrack(track: Track): Promise<void> {
  const catalog = await prismaGetCatalog();
  const index = catalog.tracks.findIndex((item) => item.id === track.id);
  if (index >= 0) catalog.tracks[index] = track;
  else catalog.tracks.push(track);
  await writeCatalog(catalog);
}

export async function prismaDeleteTrack(trackId: string): Promise<void> {
  const catalog = await prismaGetCatalog();
  catalog.tracks = catalog.tracks.filter((track) => track.id !== trackId);
  await writeCatalog(catalog);
}

export async function prismaReplaceCatalog(catalog: Catalog): Promise<void> {
  await writeCatalog(catalog);
}

export async function prismaGetBrandLogo(): Promise<string | null> {
  const prisma = getPrisma();
  const row = await prisma.siteSetting.findUnique({
    where: { key: BRAND_LOGO_SETTING_KEY },
  });
  return row?.value ?? null;
}

export async function prismaSaveBrandLogo(dataUrl: string): Promise<void> {
  const prisma = getPrisma();
  await prisma.siteSetting.upsert({
    where: { key: BRAND_LOGO_SETTING_KEY },
    update: { value: dataUrl },
    create: { key: BRAND_LOGO_SETTING_KEY, value: dataUrl },
  });
}

export async function prismaClearBrandLogo(): Promise<void> {
  const prisma = getPrisma();
  await prisma.siteSetting.deleteMany({
    where: { key: BRAND_LOGO_SETTING_KEY },
  });
}
