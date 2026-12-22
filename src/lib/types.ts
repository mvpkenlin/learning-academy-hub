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

export const TRACK_ACCESS_KINDS = ["FREE", "FREEMIUM", "PAID"] as const;
export type TrackAccessKind = (typeof TRACK_ACCESS_KINDS)[number];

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

export function normalizeModuleAccess(mod: Module): Module {
  return {
    ...mod,
    accessType: mod.accessType === "PAID" ? "PAID" : "FREE",
    priceLabel:
      mod.accessType === "PAID" && mod.priceLabel?.trim()
        ? mod.priceLabel.trim()
        : null,
  };
}

export function normalizeTrackAccess(track: Track): Track {
  return {
    ...track,
    modules: track.modules.map(normalizeModuleAccess),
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
