"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useLocale } from "@/components/layout/locale-provider";
import { reviewMissedQuestions, scorePractice, TIMED_SECONDS_PER_QUESTION } from "@/lib/practice";
import { tContent, type Question } from "@/lib/types";
import { cn } from "cn";

function topicMastery(questions: Question[], answers: Record<string, number>) {
  const buckets = new Map<string, { correct: number; total: number }>();
  for (const question of questions) {
    const tags = question.topicTags.length ? question.topicTags : ["practice"];
    for (const tag of tags) {
      const current = buckets.get(tag) ?? { correct: 0, total: 0 };
      current.total += 1;
      if (answers[question.id] === question.correctIndex) current.correct += 1;
      buckets.set(tag, current);
    }
  }
  return [...buckets.entries()].map(([tag, value]) => ({
    tag,
    percent: value.total === 0 ? 0 : Math.round((value.correct / value.total) * 100),
  }));
}

export function PracticeTest({
  moduleId,
  questions,
}: {
  moduleId: string;
  questions: Question[];
}) {
  const { dict, locale, t } = useLocale();
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"idle" | "running" | "results" | "review">("idle");
  const [timed, setTimed] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState(questions);

  const result = useMemo(
    () => scorePractice(activeQuestions, answers),
    [activeQuestions, answers],
  );
  const mastery = useMemo(
    () => topicMastery(activeQuestions, answers),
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

  useEffect(() => {
    if (mode !== "running") return;
    function onKey(event: KeyboardEvent) {
      const question = activeQuestions[index];
      if (!question) return;
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= question.options.length) {
        choose(question.id, numeric - 1);
      }
      if (event.key === "Enter") {
        event.preventDefault();
        goNext();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, index, activeQuestions, answers, revealed]);

  function start(nextTimed: boolean, subset = questions) {
    setTimed(nextTimed);
    setActiveQuestions(subset);
    setAnswers({});
    setRevealed({});
    setIndex(0);
    setSecondsLeft(subset.length * TIMED_SECONDS_PER_QUESTION);
    setMode("running");
  }

  function choose(questionId: string, optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setRevealed((prev) => ({ ...prev, [questionId]: true }));
  }

  function goNext() {
    const question = activeQuestions[index];
    if (!question || answers[question.id] === undefined) return;
    if (index < activeQuestions.length - 1) {
      setIndex((value) => value + 1);
    } else {
      void finish();
    }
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
      <Card className="surface-card">
        <CardHeader>
          <CardTitle>{dict.practice.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">{dict.practice.subtitle}</p>
          <p className="text-xs text-muted-foreground">{dict.practice.keyboardHint}</p>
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
    const selected = answers[question.id];
    const showReveal = Boolean(revealed[question.id]);
    const progressValue = Math.round(((index + (showReveal ? 1 : 0)) / activeQuestions.length) * 100);

    return (
      <Card className="surface-card">
        <CardHeader className="space-y-4">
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
          <div className="flex gap-1.5">
            {activeQuestions.map((item, step) => (
              <span
                key={item.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  step < index || (step === index && showReveal)
                    ? "bg-primary"
                    : step === index
                      ? "bg-primary/40"
                      : "bg-muted",
                )}
              />
            ))}
          </div>
          <Progress value={progressValue} />
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-base font-medium leading-7">{tContent(question.prompt, locale)}</p>
          <div className="flex flex-wrap gap-2">
            {question.topicTags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          {question.options.map((option, optionIndex) => {
            const isSelected = selected === optionIndex;
            const isCorrect = optionIndex === question.correctIndex;
            return (
              <button
                key={optionIndex}
                type="button"
                onClick={() => choose(question.id, optionIndex)}
                className={cn(
                  "w-full rounded-xl border px-4 py-3 text-left text-sm transition",
                  !showReveal && isSelected && "border-primary bg-primary/5",
                  !showReveal && !isSelected && "border-border hover:bg-muted",
                  showReveal && isCorrect && "border-emerald-500/50 bg-emerald-500/10",
                  showReveal && isSelected && !isCorrect && "border-destructive/40 bg-destructive/10",
                  showReveal && !isSelected && !isCorrect && "border-border opacity-70",
                )}
              >
                <span className="mr-2 font-mono text-xs text-muted-foreground">
                  {optionIndex + 1}
                </span>
                {tContent(option, locale)}
              </button>
            );
          })}
          <AnimatePresence>
            {showReveal ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "rounded-xl border px-4 py-3 text-sm",
                  selected === question.correctIndex
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-destructive/30 bg-destructive/10",
                )}
              >
                <p className="font-medium">
                  {selected === question.correctIndex
                    ? dict.practice.correct
                    : dict.practice.incorrect}
                </p>
                <p className="mt-1 text-muted-foreground">
                  {dict.practice.explanation}: {tContent(question.explanation, locale)}
                </p>
              </motion.div>
            ) : (
              <p className="text-xs text-muted-foreground">{dict.practice.selectPrompt}</p>
            )}
          </AnimatePresence>
          <p className="text-xs text-muted-foreground">{dict.practice.keyboardHint}</p>
          <div className="flex justify-end gap-2 pt-2">
            {index < activeQuestions.length - 1 ? (
              <Button type="button" disabled={selected === undefined} onClick={goNext}>
                {dict.practice.next}
              </Button>
            ) : (
              <Button type="button" disabled={selected === undefined} onClick={() => void finish()}>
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
            <Card key={question.id} className="surface-card">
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
      <Card className="surface-card">
        <CardHeader>
          <CardTitle>{dict.practice.results}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            <ProgressRing value={result.percent} size={128} />
            <div>
              <p className="text-3xl font-semibold">
                {dict.practice.score}: {result.score}/{result.total}
              </p>
              <p className="text-sm text-muted-foreground">{result.percent}%</p>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-medium">{dict.practice.mastery}</h3>
            {mastery.map((item) => (
              <div key={item.tag} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{item.tag}</span>
                  <span className="tabular-nums text-muted-foreground">{item.percent}%</span>
                </div>
                <Progress value={item.percent} />
              </div>
            ))}
          </div>
          {activeQuestions.map((question) => {
            const given = answers[question.id];
            const correct = given === question.correctIndex;
            return (
              <div key={question.id} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-medium">{tContent(question.prompt, locale)}</p>
                <p className={correct ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}>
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
