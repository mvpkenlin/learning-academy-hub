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

export interface Module {
  id: string;
  trackId: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  sortOrder: number;
  lessons: Lesson[];
  lab: Lab | null;
  questions: Question[];
}

export interface Track {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  published: boolean;
  sortOrder: number;
  modules: Module[];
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
