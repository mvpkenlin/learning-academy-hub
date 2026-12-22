"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "@/components/layout/locale-provider";
import type {
  IntakeAnswers,
  IntakeExperience,
  IntakeGoal,
  IntakeRole,
} from "@/lib/types";

export function IntakeQuiz() {
  const { dict, t } = useLocale();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<IntakeAnswers>>({});
  const [saving, setSaving] = useState(false);

  const options = useMemo(() => {
    if (step === 0) {
      return (Object.keys(dict.intake.roles) as IntakeRole[]).map((id) => ({
        id,
        label: dict.intake.roles[id],
      }));
    }
    if (step === 1) {
      return (Object.keys(dict.intake.experience) as IntakeExperience[]).map((id) => ({
        id,
        label: dict.intake.experience[id],
      }));
    }
    return (Object.keys(dict.intake.goals) as IntakeGoal[]).map((id) => ({
      id,
      label: dict.intake.goals[id],
    }));
  }, [dict, step]);

  const title =
    step === 0
      ? dict.intake.roleTitle
      : step === 1
        ? dict.intake.experienceTitle
        : dict.intake.goalTitle;

  const selected =
    step === 0 ? answers.role : step === 1 ? answers.experience : answers.goal;

  function choose(id: string) {
    if (step === 0) setAnswers((prev) => ({ ...prev, role: id as IntakeRole }));
    if (step === 1) setAnswers((prev) => ({ ...prev, experience: id as IntakeExperience }));
    if (step === 2) setAnswers((prev) => ({ ...prev, goal: id as IntakeGoal }));
  }

  async function finish() {
    if (!answers.role || !answers.experience || !answers.goal) return;
    setSaving(true);
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intake: answers }),
    });
    router.push("/tracks/practical-ai-skills");
    router.refresh();
  }

  return (
    <Card className="surface-card mx-auto max-w-2xl">
      <CardHeader className="space-y-3">
        <p className="text-xs text-muted-foreground">
          {t(dict.intake.step, { current: step + 1 })}
        </p>
        <Progress value={((step + 1) / 3) * 100} />
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {options.map((option) => (
          <motion.button
            key={option.id}
            type="button"
            onClick={() => choose(option.id)}
            whileTap={reduceMotion ? undefined : { scale: 0.99 }}
            className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
              selected === option.id
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border hover:bg-muted"
            }`}
          >
            {option.label}
          </motion.button>
        ))}
        <div className="flex justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((value) => value - 1)}
          >
            {dict.intake.back}
          </Button>
          {step < 2 ? (
            <Button type="button" disabled={!selected} onClick={() => setStep((value) => value + 1)}>
              {dict.intake.next}
            </Button>
          ) : (
            <Button type="button" disabled={!selected || saving} onClick={() => void finish()}>
              {dict.intake.finish}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
