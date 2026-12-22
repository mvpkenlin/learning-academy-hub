import type { Module, Track, UserProgress } from "@/lib/types";

export function lessonCompletion(track: Track, progress: UserProgress) {
  const lessons = track.modules.flatMap((mod) => mod.lessons);
  const done = lessons.filter((lesson) =>
    progress.completedLessonIds.includes(lesson.id),
  ).length;
  return {
    done,
    total: lessons.length,
    percent: lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100),
  };
}

export function moduleLessonCompletion(mod: Module, progress: UserProgress) {
  const done = mod.lessons.filter((lesson) =>
    progress.completedLessonIds.includes(lesson.id),
  ).length;
  return {
    done,
    total: mod.lessons.length,
    percent:
      mod.lessons.length === 0
        ? 0
        : Math.round((done / mod.lessons.length) * 100),
  };
}

export function catalogCounts(track: Track | undefined) {
  const modules = track?.modules ?? [];
  return {
    modules: modules.length,
    lessons: modules.reduce((sum, mod) => sum + mod.lessons.length, 0),
    labs: modules.filter((mod) => mod.lab).length,
    questions: modules.reduce((sum, mod) => sum + mod.questions.length, 0),
  };
}
