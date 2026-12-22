import { IntakeQuiz } from "@/components/learning/intake-quiz";
import { getRequestDictionary } from "@/lib/locale";
import { Suspense } from "react";

async function IntakeContent() {
  const { dict } = await getRequestDictionary();
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold">{dict.intake.title}</h1>
        <p className="text-muted-foreground">{dict.intake.subtitle}</p>
      </div>
      <IntakeQuiz />
    </div>
  );
}

export default function IntakePage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <IntakeContent />
    </Suspense>
  );
}
