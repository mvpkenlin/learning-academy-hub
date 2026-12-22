import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { PageContainer } from "@/components/layout/page-container";
import { ModuleAccessBadge } from "@/components/learning/module-access-badge";
import { TrackAccessBadge } from "@/components/learning/track-access-badge";
import { getCurrentUser } from "@/lib/auth";
import { recommendJourney } from "@/lib/intake";
import { getRequestDictionary } from "@/lib/locale";
import { lessonCompletion, moduleLessonCompletion } from "@/lib/progress-metrics";
import { getProgress, getTrackBySlug } from "@/lib/store";
import { tContent } from "@/lib/types";
import { cn } from "cn";

async function TrackContent({
  params,
}: {
  params: Promise<{ trackSlug: string }>;
}) {
  const { trackSlug } = await params;
  const { locale, dict } = await getRequestDictionary();
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);
  const recommendation = progress.intake
    ? recommendJourney(progress.intake, track.modules)
    : null;
  const rationale =
    progress.intake && recommendation
      ? dict.intake.rationale[progress.intake.experience][progress.intake.goal]
      : null;
  const completion = lessonCompletion(track, progress);

  return (
    <PageContainer className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card px-6 py-8 shadow-[var(--shadow-soft)] sm:px-8">
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-muted-foreground">{dict.track.overview}</p>
              <TrackAccessBadge track={track} />
            </div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{tContent(track.title, locale)}</h1>
            <p className="max-w-3xl text-muted-foreground">{tContent(track.summary, locale)}</p>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={completion.percent} />
            <div>
              <p className="text-sm font-medium">{dict.home.trackProgress}</p>
              <p className="text-sm text-muted-foreground">
                {dict.home.completedLessons
                  .replace("{done}", String(completion.done))
                  .replace("{total}", String(completion.total))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {recommendation ? (
        <Card className="surface-card border-primary/20 bg-accent/30">
          <CardHeader>
            <Badge className="w-fit">{dict.home.recommendedForYou}</Badge>
            <CardTitle>{dict.track.yourStart}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="font-medium">
              {tContent(
                track.modules.find((mod) => mod.slug === recommendation.startModuleSlug)?.title ??
                  track.title,
                locale,
              )}
            </p>
            {rationale ? <p className="text-muted-foreground">{rationale}</p> : null}
            <Link href="/intake" className="underline underline-offset-4">
              {dict.track.retakeQuiz}
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="surface-card">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-2">
            <p className="text-sm text-muted-foreground">{dict.track.noIntake}</p>
            <Link href="/intake" className={cn(buttonVariants())}>
              {dict.home.startQuiz}
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {track.modules
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((mod) => {
            const isStart = recommendation?.startModuleSlug === mod.slug;
            const isPriority = recommendation?.priorityModuleSlugs.includes(mod.slug);
            const moduleProgress = moduleLessonCompletion(mod, progress);
            return (
              <Card
                key={mod.id}
                className={cn("interactive-card", isStart && "ring-2 ring-primary/50")}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>
                      {mod.sortOrder}. {tContent(mod.title, locale)}
                    </CardTitle>
                    <ModuleAccessBadge module={mod} />
                    {isStart ? <Badge>{dict.home.recommendedForYou}</Badge> : null}
                    {isStart ? <Badge variant="secondary">{dict.track.recommended}</Badge> : null}
                    {isPriority ? <Badge variant="outline">{dict.track.priority}</Badge> : null}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {tContent(mod.summary, locale)}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span>{dict.track.lessonsCount.replace("{count}", String(mod.lessons.length))}</span>
                    <span>·</span>
                    <span>{dict.track.videosCount.replace("{count}", String(mod.lessons.length))}</span>
                    <span>·</span>
                    <span>{dict.track.labsCount.replace("{count}", String(mod.lab ? 1 : 0))}</span>
                    <span>·</span>
                    <span>
                      {dict.track.questionsCount.replace("{count}", String(mod.questions.length))}
                    </span>
                  </div>
                  <Progress value={moduleProgress.percent} />
                  <Link
                    href={`/tracks/${track.slug}/modules/${mod.slug}`}
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    {dict.track.openModule}
                    <ArrowRight />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
      </div>
    </PageContainer>
  );
}

export default function TrackPage({
  params,
}: {
  params: Promise<{ trackSlug: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <TrackContent params={params} />
    </Suspense>
  );
}
