export const LOCALES = ["en", "zh-Hant", "zh-Hans"] as const;
export type Locale = (typeof LOCALES)[number];

export type LocalizedText = Record<Locale, string>;

export type IntakeRole =
  | "student"
  | "professional"
  | "developer"
  | "manager"
  | "trainer";

export type IntakeExperience = "beginner" | "intermediate" | "advanced";

export type IntakeGoal =
  | "foundations"
  | "productivity"
  | "build"
  | "rag"
  | "agents";

export interface IntakeAnswers {
  role: IntakeRole;
  experience: IntakeExperience;
  goal: IntakeGoal;
}

export interface IntakeRecommendation {
  startModuleSlug: string;
  priorityModuleSlugs: string[];
  rationaleKey: string;
}

export interface LessonTimestamp {
  time: string;
  label: LocalizedText;
}

export interface Lesson {
  id: string;
  moduleId: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  youtubeUrl: string | null;
  durationLabel: string;
  takeaways: LocalizedText[];
  timestamps: LessonTimestamp[];
  readingNotes: LocalizedText;
  sortOrder: number;
}

export interface LabStep {
  id: string;
  title: LocalizedText;
  instruction: LocalizedText;
  snippet: string | null;
  expectedOutput: LocalizedText | null;
}

export interface Lab {
  id: string;
  moduleId: string;
  title: LocalizedText;
  summary: LocalizedText;
  sandboxUrl: string | null;
  sandboxLabel: LocalizedText | null;
  steps: LabStep[];
}

export interface Question {
  id: string;
  moduleId: string;
  prompt: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
  topicTags: string[];
  sortOrder: number;
}

export const MODULE_ACCESS_TYPES = ["FREE", "PAID"] as const;
export type ModuleAccessType = (typeof MODULE_ACCESS_TYPES)[number];
export const TRACK_ACCESS_TYPES = MODULE_ACCESS_TYPES;
export type TrackAccessType = ModuleAccessType;

export interface Module {
  id: string;
  trackId: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  sortOrder: number;
  accessType: ModuleAccessType;
  priceLabel: string | null;
  lessons: Lesson[];
  lab: Lab | null;
  questions: Question[];
}

export const LEARNER_STATUSES = ["ACTIVE", "SUSPENDED"] as const;
export type LearnerStatus = (typeof LEARNER_STATUSES)[number];

export const ENROLLMENT_GRANTERS = ["SELF_FREE", "ADMIN"] as const;
export type EnrollmentGranter = (typeof ENROLLMENT_GRANTERS)[number];

export const LEARNER_EVENT_TYPES = [
  "REGISTERED",
  "LOGIN",
  "LESSON_VIEW",
  "LESSON_COMPLETE",
  "LAB_PROGRESS",
  "QUIZ_SUBMIT",
] as const;
export type LearnerEventType = (typeof LEARNER_EVENT_TYPES)[number];

export interface Track {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  published: boolean;
  sortOrder: number;
  modules: Module[];
}

export interface Learner {
  id: string;
  name: string;
  email: string;
  status: LearnerStatus;
  createdAt: string;
  lastActiveAt: string;
}

export interface LearnerRecord extends Learner {
  passwordHash: string;
}

export interface Enrollment {
  id: string;
  learnerId: string;
  moduleId: string;
  trackId: string;
  grantedBy: EnrollmentGranter;
  createdAt: string;
}

export interface LearnerActivity {
  id: string;
  learnerId: string;
  eventType: LearnerEventType;
  trackId: string | null;
  createdAt: string;
}

export interface AcademyStore extends Catalog {
  learners: LearnerRecord[];
  enrollments: Enrollment[];
  activities: LearnerActivity[];
}

export interface PracticeAttempt {
  moduleId: string;
  answers: Record<string, number>;
  score: number;
  total: number;
  missedQuestionIds: string[];
  timed: boolean;
  completedAt: string;
}

export interface UserProgress {
  id: string;
  userId: string;
  trackId: string | null;
  intake: IntakeAnswers | null;
  completedLessonIds: string[];
  labCheckpoints: Record<string, string[]>;
  practiceAttempts: PracticeAttempt[];
}

export interface Catalog {
  tracks: Track[];
  progress: UserProgress[];
}

export function isModuleAccessType(value: unknown): value is ModuleAccessType {
  return value === "FREE" || value === "PAID";
}

export function isTrackAccessType(value: unknown): value is TrackAccessType {
  return isModuleAccessType(value);
}

type LegacyTrack = Track & {
  accessType?: unknown;
  priceLabel?: string | null;
  modules: Array<
    Module & {
      accessType?: unknown;
      priceLabel?: string | null;
    }
  >;
};

export function normalizeModuleAccess(
  mod: Module & { accessType?: unknown; priceLabel?: string | null },
  fallbackAccess?: unknown,
  fallbackPrice?: string | null,
): Module {
  const accessType =
    mod.accessType === "PAID" || (mod.accessType == null && fallbackAccess === "PAID")
      ? "PAID"
      : "FREE";
  const rawPrice = mod.priceLabel ?? (accessType === "PAID" ? fallbackPrice : null);
  return {
    ...mod,
    accessType,
    priceLabel: rawPrice?.trim() ? rawPrice.trim() : null,
  };
}

export function normalizeTrackAccess(track: Track | LegacyTrack): Track {
  const legacy = track as LegacyTrack;
  return {
    id: track.id,
    slug: track.slug,
    title: track.title,
    summary: track.summary,
    published: track.published,
    sortOrder: track.sortOrder,
    modules: (track.modules ?? []).map((mod) =>
      normalizeModuleAccess(mod, legacy.accessType, legacy.priceLabel ?? null),
    ),
  };
}

export function loc(
  en: string,
  zhHant: string,
  zhHans: string,
): LocalizedText {
  return { en, "zh-Hant": zhHant, "zh-Hans": zhHans };
}

export function tContent(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.en;
}
