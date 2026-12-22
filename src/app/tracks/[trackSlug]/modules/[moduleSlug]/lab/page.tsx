import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LearningStudio } from "@/components/learning/learning-studio";
import { getCurrentUser } from "@/lib/auth";
import { findModule, getProgress, getTrackBySlug } from "@/lib/store";

async function LabContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  const { trackSlug, moduleSlug } = await params;
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const mod = findModule(track, moduleSlug);
  if (!mod?.lab) notFound();
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);
  const firstLesson = mod.lessons.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0] ?? null;

  return (
    <LearningStudio
      track={track}
      module={mod}
      lesson={firstLesson}
      progress={progress}
      initialTab="lab"
    />
  );
}

export default function LabPage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <LabContent params={params} />
    </Suspense>
  );
}
