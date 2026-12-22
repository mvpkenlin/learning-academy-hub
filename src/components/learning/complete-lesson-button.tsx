"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/layout/locale-provider";

export function CompleteLessonButton({
  lessonId,
  initiallyComplete,
}: {
  lessonId: string;
  initiallyComplete: boolean;
}) {
  const { dict } = useLocale();
  const [done, setDone] = useState(initiallyComplete);

  async function mark() {
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completeLessonId: lessonId }),
    });
    setDone(true);
  }

  return (
    <Button type="button" onClick={() => void mark()} disabled={done}>
      {done ? dict.lesson.completed : dict.lesson.markComplete}
    </Button>
  );
}
