import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestStartCard } from "@/components/learning/guest-start-card";
import { LearningStudio } from "@/components/learning/learning-studio";
import { LockedModuleCard } from "@/components/learning/locked-module-card";
import { PageContainer } from "@/components/layout/page-container";
import { findLesson, getProgress, getTrackBySlug } from "@/lib/store";
import { recordLessonView, resolveModuleGate } from "@/lib/track-gate";

async function LessonContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string; lessonSlug: string }>;
}) {
  const { trackSlug, moduleSlug, lessonSlug } = await params;
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const { module: mod, lesson } = findLesson(track, moduleSlug, lessonSlug);
  if (!mod || !lesson) notFound();
  const nextPath = `/tracks/${track.slug}/modules/${mod.slug}/lessons/${lesson.slug}`;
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

  await recordLessonView(track.id);
  const progress = await getProgress(user.id);

  return (
    <LearningStudio
      track={track}
      module={mod}
      lesson={lesson}
      progress={progress}
      initialTab="overview"
    />
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string; lessonSlug: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <LessonContent params={params} />
    </Suspense>
  );
}
