import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CompleteLessonButton } from "@/components/learning/complete-lesson-button";
import { YoutubePlayer } from "@/components/learning/youtube-player";
import { getCurrentUser } from "@/lib/auth";
import { getRequestDictionary } from "@/lib/locale";
import { findLesson, getProgress, getTrackBySlug } from "@/lib/store";
import { tContent } from "@/lib/types";

async function LessonContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string; lessonSlug: string }>;
}) {
  const { trackSlug, moduleSlug, lessonSlug } = await params;
  const { locale, dict } = await getRequestDictionary();
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const { module: mod, lesson } = findLesson(track, moduleSlug, lessonSlug);
  if (!mod || !lesson) notFound();
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);
  const lessons = mod.lessons.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const prev = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <div className="space-y-6">
      <Link
        href={`/tracks/${track.slug}/modules/${mod.slug}`}
        className="text-sm underline underline-offset-4"
      >
        {tContent(mod.title, locale)}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold">{tContent(lesson.title, locale)}</h1>
        <p className="mt-2 text-muted-foreground">{tContent(lesson.summary, locale)}</p>
      </div>
      <YoutubePlayer url={lesson.youtubeUrl} title={tContent(lesson.title, locale)} />
      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 font-semibold">{dict.lesson.takeaways}</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {lesson.takeaways.map((item, i) => (
              <li key={i}>{tContent(item, locale)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-semibold">{dict.lesson.timestamps}</h2>
          <ul className="space-y-1 text-sm">
            {lesson.timestamps.map((stamp) => (
              <li key={stamp.time}>
                <span className="font-mono text-xs">{stamp.time}</span>{" "}
                {tContent(stamp.label, locale)}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section>
        <h2 className="mb-2 font-semibold">{dict.lesson.notes}</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          {tContent(lesson.readingNotes, locale)}
        </p>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <CompleteLessonButton
          lessonId={lesson.id}
          initiallyComplete={progress.completedLessonIds.includes(lesson.id)}
        />
        {prev ? (
          <Link
            href={`/tracks/${track.slug}/modules/${mod.slug}/lessons/${prev.slug}`}
            className="text-sm underline underline-offset-4"
          >
            {dict.lesson.prevLesson}
          </Link>
        ) : null}
        {next ? (
          <Link
            href={`/tracks/${track.slug}/modules/${mod.slug}/lessons/${next.slug}`}
            className="text-sm underline underline-offset-4"
          >
            {dict.lesson.nextLesson}
          </Link>
        ) : (
          <Link
            href={`/tracks/${track.slug}/modules/${mod.slug}/lab`}
            className="text-sm underline underline-offset-4"
          >
            {dict.module.openLab}
          </Link>
        )}
      </div>
    </div>
  );
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string; lessonSlug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <LessonContent params={params} />
    </Suspense>
  );
}
