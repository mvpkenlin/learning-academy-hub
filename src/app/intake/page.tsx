import { IntakeQuiz } from "@/components/learning/intake-quiz";
import { PageContainer } from "@/components/layout/page-container";
import { getRequestDictionary } from "@/lib/locale";
import { Suspense } from "react";

async function IntakeContent() {
  const { dict } = await getRequestDictionary();
  return (
    <PageContainer className="space-y-6">
      <div className="mx-auto max-w-2xl space-y-2 text-center sm:text-left">
        <h1 className="text-3xl font-semibold">{dict.intake.title}</h1>
        <p className="text-muted-foreground">{dict.intake.subtitle}</p>
      </div>
      <IntakeQuiz />
    </PageContainer>
  );
}

export default function IntakePage() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <IntakeContent />
    </Suspense>
  );
}
