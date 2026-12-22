import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PracticeTest } from "@/components/learning/practice-test";
import { getRequestDictionary } from "@/lib/locale";
import { findModule, getTrackBySlug } from "@/lib/store";
import { tContent } from "@/lib/types";

async function PracticeContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  const { trackSlug, moduleSlug } = await params;
  const { locale, dict } = await getRequestDictionary();
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const mod = findModule(track, moduleSlug);
  if (!mod) notFound();

  return (
    <div className="space-y-6">
      <Link
        href={`/tracks/${track.slug}/modules/${mod.slug}`}
        className="text-sm underline underline-offset-4"
      >
        {dict.practice.backToModule}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold">{tContent(mod.title, locale)}</h1>
        <p className="mt-2 text-muted-foreground">{dict.practice.subtitle}</p>
      </div>
      <PracticeTest moduleId={mod.id} questions={mod.questions} />
    </div>
  );
}

export default function PracticePage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <PracticeContent params={params} />
    </Suspense>
  );
}
