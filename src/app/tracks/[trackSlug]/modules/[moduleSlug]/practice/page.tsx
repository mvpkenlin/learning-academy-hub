import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LearningStudio } from "@/components/learning/learning-studio";
import { getCurrentUser } from "@/lib/auth";
import { findModule, getProgress, getTrackBySlug } from "@/lib/store";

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
  const user = await getCurrentUser();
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
