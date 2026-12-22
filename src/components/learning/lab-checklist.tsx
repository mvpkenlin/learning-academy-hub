"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "@/components/layout/locale-provider";
import { tContent, type Lab } from "@/lib/types";
import { cn } from "cn";

export function LabChecklist({
  lab,
  initialChecked,
}: {
  lab: Lab;
  initialChecked: string[];
}) {
  const { dict, locale, t } = useLocale();
  const [checked, setChecked] = useState<string[]>(initialChecked);
  const [copied, setCopied] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const percent =
    lab.steps.length === 0 ? 0 : Math.round((checked.length / lab.steps.length) * 100);

  async function toggle(stepId: string, next: boolean) {
    const updated = next
      ? [...new Set([...checked, stepId])]
      : checked.filter((id) => id !== stepId);
    setChecked(updated);
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        labId: lab.id,
        checkpointId: stepId,
        checked: next,
      }),
    });
  }

  async function copy(text: string, id: string) {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  }

  async function reset() {
    setChecked([]);
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetLabId: lab.id }),
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">
              {t(dict.lab.progress, { done: checked.length, total: lab.steps.length })}
            </p>
            <p className="text-xs text-muted-foreground">{percent}%</p>
          </div>
          <div className="flex gap-2">
            {lab.sandboxUrl ? (
              <a href={lab.sandboxUrl} target="_blank" rel="noreferrer">
                <Button type="button" variant="outline">
                  {lab.sandboxLabel ? tContent(lab.sandboxLabel, locale) : dict.lab.sandbox}
                </Button>
              </a>
            ) : null}
            <Button type="button" variant="ghost" onClick={() => void reset()}>
              {dict.lab.reset}
            </Button>
          </div>
        </div>
        <div className="mt-3">
          <Progress value={percent} />
        </div>
      </div>
      {lab.steps.map((step, index) => {
        const isChecked = checked.includes(step.id);
        return (
          <motion.div
            key={step.id}
            initial={false}
            animate={
              isChecked && !reduceMotion
                ? { scale: [1, 1.01, 1] }
                : { scale: 1 }
            }
          >
            <Card
              className={cn(
                "surface-card transition-colors",
                isChecked && "border-primary/30 bg-accent/30",
              )}
            >
              <CardHeader>
                <CardTitle className="flex items-start gap-3 text-base">
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={(value) => void toggle(step.id, Boolean(value))}
                    className="mt-0.5"
                  />
                  <span>
                    {index + 1}. {tContent(step.title, locale)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-6 text-muted-foreground">
                  {tContent(step.instruction, locale)}
                </p>
                {step.snippet ? (
                  <div className="overflow-hidden rounded-xl border border-border bg-zinc-950 text-zinc-50">
                    <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                      <span className="text-[11px] tracking-wide text-zinc-400 uppercase">
                        Prompt
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-zinc-100 hover:bg-white/10 hover:text-white"
                        onClick={() => void copy(step.snippet!, step.id)}
                      >
                        {copied === step.id ? <Check /> : <Copy />}
                        {copied === step.id ? dict.lab.copied : dict.lab.copy}
                      </Button>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap p-3 font-mono text-xs leading-6">
                      {step.snippet}
                    </pre>
                  </div>
                ) : null}
                {step.expectedOutput ? (
                  <p className="rounded-xl bg-muted/70 px-3 py-2 text-sm">
                    <span className="font-medium">{dict.lab.expected}: </span>
                    {tContent(step.expectedOutput, locale)}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
