"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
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
  const reduceMotion = useReducedMotion();

  async function mark() {
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completeLessonId: lessonId }),
    });
    setDone(true);
  }

  return (
    <motion.div
      animate={done && !reduceMotion ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={{ duration: 0.28 }}
    >
      <Button type="button" onClick={() => void mark()} disabled={done}>
        {done ? <CheckCircle2 /> : null}
        {done ? dict.lesson.completed : dict.lesson.markComplete}
      </Button>
    </motion.div>
  );
}
