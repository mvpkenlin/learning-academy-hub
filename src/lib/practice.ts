import type { PracticeAttempt, Question } from "@/lib/types";

export interface ScoreResult {
  score: number;
  total: number;
  percent: number;
  missedQuestionIds: string[];
  correctQuestionIds: string[];
}

export function scorePractice(
  questions: Pick<Question, "id" | "correctIndex">[],
  answers: Record<string, number>,
): ScoreResult {
  const missedQuestionIds: string[] = [];
  const correctQuestionIds: string[] = [];

  for (const question of questions) {
    const given = answers[question.id];
    if (given === question.correctIndex) {
      correctQuestionIds.push(question.id);
    } else {
      missedQuestionIds.push(question.id);
    }
  }

  const total = questions.length;
  const score = correctQuestionIds.length;
  const percent = total === 0 ? 0 : Math.round((score / total) * 100);

  return { score, total, percent, missedQuestionIds, correctQuestionIds };
}

export function reviewMissedQuestions<T extends Pick<Question, "id">>(
  questions: T[],
  missedQuestionIds: string[],
): T[] {
  const missed = new Set(missedQuestionIds);
  return questions.filter((question) => missed.has(question.id));
}

export function latestAttemptForModule(
  attempts: PracticeAttempt[],
  moduleId: string,
): PracticeAttempt | undefined {
  return [...attempts]
    .reverse()
    .find((attempt) => attempt.moduleId === moduleId);
}

export const TIMED_SECONDS_PER_QUESTION = 60;
