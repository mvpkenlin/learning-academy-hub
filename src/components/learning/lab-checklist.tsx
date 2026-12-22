"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/layout/locale-provider";
import { tContent, type Lab } from "@/lib/types";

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t(dict.lab.progress, { done: checked.length, total: lab.steps.length })}
        </p>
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
      {lab.steps.map((step, index) => {
        const isChecked = checked.includes(step.id);
        return (
          <Card key={step.id}>
            <CardHeader>
              <CardTitle className="flex items-start gap-3 text-base">
                <input
                  type="checkbox"
                  className="mt-1 size-4"
                  checked={isChecked}
                  onChange={(event) => void toggle(step.id, event.target.checked)}
                />
                <span>
                  {index + 1}. {tContent(step.title, locale)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {tContent(step.instruction, locale)}
              </p>
              {step.snippet ? (
                <div className="rounded-lg bg-muted p-3">
                  <pre className="overflow-x-auto whitespace-pre-wrap text-xs">{step.snippet}</pre>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => void copy(step.snippet!, step.id)}
                  >
                    {copied === step.id ? dict.lab.copied : dict.lab.copy}
                  </Button>
                </div>
              ) : null}
              {step.expectedOutput ? (
                <p className="text-sm">
                  <span className="font-medium">{dict.lab.expected}: </span>
                  {tContent(step.expectedOutput, locale)}
                </p>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
