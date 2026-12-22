"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/layout/locale-provider";
import { reviewMissedQuestions, scorePractice, TIMED_SECONDS_PER_QUESTION } from "@/lib/practice";
import { tContent, type Question } from "@/lib/types";

export function PracticeTest({
  moduleId,
  questions,
}: {
  moduleId: string;
  questions: Question[];
}) {
  const { dict, locale, t } = useLocale();
  const [mode, setMode] = useState<"idle" | "running" | "results" | "review">("idle");
  const [timed, setTimed] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState(questions);

  const result = useMemo(
    () => scorePractice(activeQuestions, answers),
    [activeQuestions, answers],
  );

  useEffect(() => {
    if (mode !== "running" || !timed) return;
    if (secondsLeft <= 0) {
      void finish();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, timed, secondsLeft]);

  function start(nextTimed: boolean, subset = questions) {
    setTimed(nextTimed);
    setActiveQuestions(subset);
    setAnswers({});
    setIndex(0);
    setSecondsLeft(subset.length * TIMED_SECONDS_PER_QUESTION);
    setMode("running");
  }

  async function finish() {
    const scored = scorePractice(activeQuestions, answers);
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        practiceAttempt: {
          moduleId,
          answers,
          score: scored.score,
          total: scored.total,
          missedQuestionIds: scored.missedQuestionIds,
          timed,
          completedAt: new Date().toISOString(),
        },
      }),
    });
    setMode("results");
  }

  if (mode === "idle") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{dict.practice.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{dict.practice.subtitle}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => start(false)}>
              {dict.practice.untimed}
            </Button>
            <Button type="button" variant="outline" onClick={() => start(true)}>
              {dict.practice.timed}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (mode === "running") {
    const question = activeQuestions[index];
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">
              {t(dict.practice.questionOf, {
                current: index + 1,
                total: activeQuestions.length,
              })}
            </CardTitle>
            {timed ? (
              <Badge variant="secondary">
                {dict.practice.timeLeft}: {secondsLeft}s
              </Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="font-medium">{tContent(question.prompt, locale)}</p>
          <div className="flex flex-wrap gap-2">
            {question.topicTags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          {question.options.map((option, optionIndex) => (
            <button
              key={optionIndex}
              type="button"
              onClick={() =>
                setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
              }
              className={`w-full rounded-lg border px-4 py-3 text-left text-sm ${
                answers[question.id] === optionIndex
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted"
              }`}
            >
              {tContent(option, locale)}
            </button>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            {index < activeQuestions.length - 1 ? (
              <Button type="button" onClick={() => setIndex((value) => value + 1)}>
                {dict.practice.next}
              </Button>
            ) : (
              <Button type="button" onClick={() => void finish()}>
                {dict.practice.submit}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const missed = reviewMissedQuestions(activeQuestions, result.missedQuestionIds);

  if (mode === "review") {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">{dict.practice.reviewMissed}</h2>
        {missed.length === 0 ? (
          <p>{dict.practice.noMissed}</p>
        ) : (
          missed.map((question) => (
            <Card key={question.id}>
              <CardHeader>
                <CardTitle className="text-base">{tContent(question.prompt, locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  {dict.practice.yourAnswer}:{" "}
                  {answers[question.id] === undefined
                    ? dict.practice.unanswered
                    : tContent(question.options[answers[question.id]], locale)}
                </p>
                <p>
                  {dict.practice.correctAnswer}:{" "}
                  {tContent(question.options[question.correctIndex], locale)}
                </p>
                <p className="text-muted-foreground">
                  {dict.practice.explanation}: {tContent(question.explanation, locale)}
                </p>
              </CardContent>
            </Card>
          ))
        )}
        <Button type="button" variant="outline" onClick={() => setMode("results")}>
          {dict.practice.results}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{dict.practice.results}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-3xl font-semibold">
            {dict.practice.score}: {result.score}/{result.total} ({result.percent}%)
          </p>
          {activeQuestions.map((question) => {
            const given = answers[question.id];
            const correct = given === question.correctIndex;
            return (
              <div key={question.id} className="rounded-lg border border-border p-3 text-sm">
                <p className="font-medium">{tContent(question.prompt, locale)}</p>
                <p className={correct ? "text-emerald-700" : "text-destructive"}>
                  {correct ? dict.practice.correct : dict.practice.incorrect}
                </p>
                <p className="text-muted-foreground">
                  {dict.practice.explanation}: {tContent(question.explanation, locale)}
                </p>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setMode("review")}>
              {dict.practice.reviewMissed}
            </Button>
            <Button type="button" variant="outline" onClick={() => start(timed)}>
              {dict.practice.retry}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
