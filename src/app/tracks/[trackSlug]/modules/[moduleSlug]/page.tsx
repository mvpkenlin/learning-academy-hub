import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Clapperboard, FlaskConical, Target } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { GuestStartCard } from "@/components/learning/guest-start-card";
import { LockedModuleCard } from "@/components/learning/locked-module-card";
import { ModuleAccessBadge } from "@/components/learning/module-access-badge";
import { getRequestDictionary } from "@/lib/locale";
import { findModule, getTrackBySlug } from "@/lib/store";
import { resolveModuleGate } from "@/lib/track-gate";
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
  const nextPath = `/tracks/${track.slug}/modules/${mod.slug}`;
  const { user, decision } = await resolveModuleGate(track, mod);

  if (!decision.allowed) {
    return (
      <PageContainer className="space-y-6">
        <Link
          href={`/tracks/${track.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {dict.module.backToTrack}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-semibold">{tContent(mod.title, locale)}</h1>
          <ModuleAccessBadge module={mod} />
        </div>
        {decision.reason === "guest" && mod.accessType === "FREE" ? (
          <GuestStartCard nextPath={nextPath} moduleId={mod.id} />
        ) : (
          <LockedModuleCard nextPath={nextPath} guest={!user.isAuthenticated} />
        )}
      </PageContainer>
    );
  }

  const firstLesson = mod.lessons.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const startLessonHref = firstLesson
    ? `/tracks/${track.slug}/modules/${mod.slug}/lessons/${firstLesson.slug}`
    : null;
  const labHref = `/tracks/${track.slug}/modules/${mod.slug}/lab`;
  const practiceHref = `/tracks/${track.slug}/modules/${mod.slug}/practice`;

  return (
    <PageContainer className="space-y-8">
      <Link
        href={`/tracks/${track.slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {dict.module.backToTrack}
      </Link>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-semibold sm:text-4xl">{tContent(mod.title, locale)}</h1>
          <ModuleAccessBadge module={mod} />
        </div>
        <p className="max-w-3xl text-muted-foreground">{tContent(mod.summary, locale)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {startLessonHref ? (
          <Link href={startLessonHref} className={cn(buttonVariants())}>
            <Clapperboard />
            {dict.module.startLesson}
          </Link>
        ) : null}
        {mod.lab ? (
          <Link href={labHref} className={cn(buttonVariants({ variant: "outline" }))}>
            <FlaskConical />
            {dict.module.openLab}
          </Link>
        ) : null}
        <Link href={practiceHref} className={cn(buttonVariants({ variant: "outline" }))}>
          <Target />
          {dict.module.startPractice}
        </Link>
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{dict.module.lessons}</h2>
        <div className="grid gap-3">
          {mod.lessons
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((lesson, index) => (
              <Card key={lesson.id} className="interactive-card">
                <CardHeader>
                  <p className="text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")} · {lesson.durationLabel}
                  </p>
                  <CardTitle className="text-base">{tContent(lesson.title, locale)}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    {tContent(lesson.summary, locale)}
                  </p>
                  <Link
                    href={`/tracks/${track.slug}/modules/${mod.slug}/lessons/${lesson.slug}`}
                    className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
                  >
                    {dict.module.startLesson}
                  </Link>
                </CardContent>
              </Card>
            ))}
        </div>
      </section>
    </PageContainer>
  );
}

export default function ModulePage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <ModuleContent params={params} />
    </Suspense>
  );
}
