import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRequestDictionary } from "@/lib/locale";
import { findModule, getTrackBySlug } from "@/lib/store";
import { tContent } from "@/lib/types";
import { cn } from "cn";

async function ModuleContent({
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
      <Link href={`/tracks/${track.slug}`} className="text-sm underline underline-offset-4">
        {dict.module.backToTrack}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold">{tContent(mod.title, locale)}</h1>
        <p className="mt-2 text-muted-foreground">{tContent(mod.summary, locale)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {mod.lab ? (
          <Link
            href={`/tracks/${track.slug}/modules/${mod.slug}/lab`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {dict.module.openLab}
          </Link>
        ) : null}
        <Link
          href={`/tracks/${track.slug}/modules/${mod.slug}/practice`}
          className={cn(buttonVariants())}
        >
          {dict.module.startPractice}
        </Link>
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{dict.module.lessons}</h2>
        {mod.lessons
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((lesson) => (
            <Card key={lesson.id}>
              <CardHeader>
                <CardTitle className="text-base">{tContent(lesson.title, locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {tContent(lesson.summary, locale)}
                </p>
                <Link
                  href={`/tracks/${track.slug}/modules/${mod.slug}/lessons/${lesson.slug}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  {dict.module.startLesson}
                </Link>
              </CardContent>
            </Card>
          ))}
      </section>
    </div>
  );
}

export default function ModulePage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <ModuleContent params={params} />
    </Suspense>
  );
}
