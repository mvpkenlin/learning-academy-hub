import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LearningStudio } from "@/components/learning/learning-studio";
import { getCurrentUser } from "@/lib/auth";
import { findLesson, getProgress, getTrackBySlug } from "@/lib/store";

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
  const user = await getCurrentUser();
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
