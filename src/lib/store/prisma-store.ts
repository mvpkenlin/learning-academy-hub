import { PrismaClient } from "@prisma/client";
import { BRAND_LOGO_SETTING_KEY } from "@/lib/branding";
import { createSeedCatalog } from "@/lib/seed-content";
import { createSeedLearnerData } from "@/lib/seed-learners";
import {
  normalizeTrackAccess,
  type Catalog,
  type Enrollment,
  type Lab,
  type Learner,
  type LearnerActivity,
  type LearnerEventType,
  type LearnerRecord,
  type LearnerStatus,
  type Lesson,
  type LocalizedText,
  type Question,
  type Track,
  type UserProgress,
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

async function mergeMissingSeedTracks(): Promise<void> {
  const prisma = getPrisma();
  const seed = createSeedCatalog();
  const existing = await prisma.track.findMany({ select: { id: true, slug: true } });
  const missing = seed.tracks.filter(
    (track) => !existing.some((row) => row.id === track.id || row.slug === track.slug),
  );
  if (!missing.length) return;
  const catalog = await prismaGetCatalogWithoutSeed();
  catalog.tracks = [...catalog.tracks, ...missing];
  await writeCatalog(catalog);
}

async function prismaGetCatalogWithoutSeed(): Promise<Catalog> {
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

async function ensureSeeded(): Promise<void> {
  const prisma = getPrisma();
  const count = await prisma.track.count();
  if (count === 0) {
    const seed = createSeedCatalog();
    await writeCatalog(seed);
  } else {
    await mergeMissingSeedTracks();
  }
  await ensureLearnersSeeded();
}

async function ensureLearnersSeeded(): Promise<void> {
  const prisma = getPrisma();
  const count = await prisma.learner.count();
  if (count > 0) return;
  const tracks = await readTracks();
  const seed = createSeedLearnerData(tracks);
  for (const learner of seed.learners) {
    await prisma.learner.create({
      data: {
        id: learner.id,
        name: learner.name,
        email: learner.email,
        passwordHash: learner.passwordHash,
        status: learner.status,
        createdAt: new Date(learner.createdAt),
        lastActiveAt: new Date(learner.lastActiveAt),
      },
    });
  }
  for (const enrollment of seed.enrollments) {
    await prisma.enrollment.create({
      data: {
        id: enrollment.id,
        learnerId: enrollment.learnerId,
        moduleId: enrollment.moduleId,
        trackId: enrollment.trackId,
        grantedBy: enrollment.grantedBy,
        createdAt: new Date(enrollment.createdAt),
      },
    });
  }
  for (const activity of seed.activities) {
    await prisma.learnerActivity.create({
      data: {
        id: activity.id,
        learnerId: activity.learnerId,
        eventType: activity.eventType,
        trackId: activity.trackId,
        createdAt: new Date(activity.createdAt),
      },
    });
  }
}

function toPublicLearner(row: {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt: Date;
  lastActiveAt: Date;
}): Learner {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    status: row.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
    createdAt: row.createdAt.toISOString(),
    lastActiveAt: row.lastActiveAt.toISOString(),
  };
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
      accessType: mod.accessType === "PAID" ? "PAID" : "FREE",
      priceLabel: mod.priceLabel,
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
  const existingEnrollments = await prisma.enrollment.findMany();
  await prisma.$transaction(async (tx) => {
    await tx.forumPost.deleteMany();
    await tx.forumThread.deleteMany();
    await tx.enrollment.deleteMany();
    await tx.question.deleteMany();
    await tx.lab.deleteMany();
    await tx.lesson.deleteMany();
    await tx.module.deleteMany();
    await tx.track.deleteMany();

    for (const rawTrack of catalog.tracks) {
      const track = normalizeTrackAccess(rawTrack);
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
            accessType: mod.accessType,
            priceLabel: mod.priceLabel,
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

    const moduleIds = new Set(
      catalog.tracks.flatMap((track) => track.modules.map((mod) => mod.id)),
    );
    for (const enrollment of existingEnrollments) {
      if (!moduleIds.has(enrollment.moduleId)) continue;
      await tx.enrollment.create({
        data: {
          id: enrollment.id,
          learnerId: enrollment.learnerId,
          moduleId: enrollment.moduleId,
          trackId: enrollment.trackId,
          grantedBy: enrollment.grantedBy,
          createdAt: enrollment.createdAt,
        },
      });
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

export async function prismaListLearners(): Promise<Learner[]> {
  await ensureSeeded();
  const rows = await getPrisma().learner.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map(toPublicLearner);
}

export async function prismaGetLearnerById(id: string): Promise<Learner | null> {
  await ensureSeeded();
  const row = await getPrisma().learner.findUnique({ where: { id } });
  return row ? toPublicLearner(row) : null;
}

export async function prismaGetLearnerByEmail(email: string): Promise<LearnerRecord | null> {
  await ensureSeeded();
  const row = await getPrisma().learner.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!row) {
    const fallback = await getPrisma().learner.findFirst({
      where: { email },
    });
    if (!fallback) return null;
    return {
      ...toPublicLearner(fallback),
      passwordHash: fallback.passwordHash,
    };
  }
  return { ...toPublicLearner(row), passwordHash: row.passwordHash };
}

export async function prismaCreateLearner(record: LearnerRecord): Promise<Learner> {
  const row = await getPrisma().learner.create({
    data: {
      id: record.id,
      name: record.name,
      email: record.email.toLowerCase(),
      passwordHash: record.passwordHash,
      status: record.status,
      createdAt: new Date(record.createdAt),
      lastActiveAt: new Date(record.lastActiveAt),
    },
  });
  return toPublicLearner(row);
}

export async function prismaUpdateLearner(
  id: string,
  patch: Partial<Pick<LearnerRecord, "status" | "lastActiveAt" | "name">>,
): Promise<Learner | null> {
  try {
    const row = await getPrisma().learner.update({
      where: { id },
      data: {
        status: patch.status,
        name: patch.name,
        lastActiveAt: patch.lastActiveAt ? new Date(patch.lastActiveAt) : undefined,
      },
    });
    return toPublicLearner(row);
  } catch {
    return null;
  }
}

export async function prismaListEnrollments(learnerId?: string): Promise<Enrollment[]> {
  await ensureSeeded();
  const rows = await getPrisma().enrollment.findMany({
    where: learnerId ? { learnerId } : undefined,
  });
  return rows.map((row) => ({
    id: row.id,
    learnerId: row.learnerId,
    moduleId: row.moduleId,
    trackId: row.trackId,
    grantedBy: row.grantedBy === "ADMIN" ? "ADMIN" : "SELF_FREE",
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function prismaUpsertEnrollment(enrollment: Enrollment): Promise<Enrollment> {
  const row = await getPrisma().enrollment.upsert({
    where: {
      learnerId_moduleId: {
        learnerId: enrollment.learnerId,
        moduleId: enrollment.moduleId,
      },
    },
    update: { grantedBy: enrollment.grantedBy, trackId: enrollment.trackId },
    create: {
      id: enrollment.id,
      learnerId: enrollment.learnerId,
      moduleId: enrollment.moduleId,
      trackId: enrollment.trackId,
      grantedBy: enrollment.grantedBy,
      createdAt: new Date(enrollment.createdAt),
    },
  });
  return {
    id: row.id,
    learnerId: row.learnerId,
    moduleId: row.moduleId,
    trackId: row.trackId,
    grantedBy: row.grantedBy === "ADMIN" ? "ADMIN" : "SELF_FREE",
    createdAt: row.createdAt.toISOString(),
  };
}

export async function prismaDeleteEnrollment(
  learnerId: string,
  moduleId: string,
): Promise<void> {
  await getPrisma().enrollment.deleteMany({ where: { learnerId, moduleId } });
}

export async function prismaDeleteTrackPaidEnrollments(
  learnerId: string,
  track: Track,
): Promise<void> {
  const paidIds = track.modules.filter((mod) => mod.accessType === "PAID").map((mod) => mod.id);
  if (!paidIds.length) return;
  await getPrisma().enrollment.deleteMany({
    where: { learnerId, moduleId: { in: paidIds } },
  });
}

export async function prismaAddActivity(activity: LearnerActivity): Promise<void> {
  const prisma = getPrisma();
  await prisma.learnerActivity.create({
    data: {
      id: activity.id,
      learnerId: activity.learnerId,
      eventType: activity.eventType,
      trackId: activity.trackId,
      createdAt: new Date(activity.createdAt),
    },
  });
  await prisma.learner.update({
    where: { id: activity.learnerId },
    data: { lastActiveAt: new Date(activity.createdAt) },
  });
}

export async function prismaListActivities(): Promise<LearnerActivity[]> {
  await ensureSeeded();
  const rows = await getPrisma().learnerActivity.findMany();
  return rows.map((row) => ({
    id: row.id,
    learnerId: row.learnerId,
    eventType: row.eventType as LearnerEventType,
    trackId: row.trackId,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function prismaSetLearnerStatus(
  id: string,
  status: LearnerStatus,
): Promise<Learner | null> {
  return prismaUpdateLearner(id, { status });
}
