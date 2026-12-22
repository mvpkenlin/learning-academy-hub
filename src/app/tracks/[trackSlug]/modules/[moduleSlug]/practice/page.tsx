import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestStartCard } from "@/components/learning/guest-start-card";
import { LearningStudio } from "@/components/learning/learning-studio";
import { LockedModuleCard } from "@/components/learning/locked-module-card";
import { PageContainer } from "@/components/layout/page-container";
import { findModule, getProgress, getTrackBySlug } from "@/lib/store";
import { resolveModuleGate } from "@/lib/track-gate";

async function PracticeContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  const { trackSlug, moduleSlug } = await params;
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const mod = findModule(track, moduleSlug);
  if (!mod) notFound();
  const nextPath = `/tracks/${track.slug}/modules/${mod.slug}/practice`;
  const { user, decision } = await resolveModuleGate(track, mod);

  if (!decision.allowed) {
    return (
      <PageContainer>
        {decision.reason === "guest" && mod.accessType === "FREE" ? (
          <GuestStartCard nextPath={nextPath} moduleId={mod.id} />
        ) : (
          <LockedModuleCard nextPath={nextPath} guest={!user.isAuthenticated} />
        )}
      </PageContainer>
    );
  }

  const progress = await getProgress(user.id);
  const firstLesson = mod.lessons.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0] ?? null;

  return (
    <LearningStudio
      track={track}
      module={mod}
      lesson={firstLesson}
      progress={progress}
      initialTab="practice"
    />
  );
}

export default function PracticePage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <PracticeContent params={params} />
    </Suspense>
  );
}
