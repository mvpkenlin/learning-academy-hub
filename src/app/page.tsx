import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  FlaskConical,
  Sparkles,
  Target,
} from "lucide-react";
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
import { catalogCounts, lessonCompletion, moduleLessonCompletion } from "@/lib/progress-metrics";
import { getProgress, getTracks } from "@/lib/store";
import { tContent } from "@/lib/types";
import { cn } from "cn";

async function HomeContent() {
  const { locale, dict } = await getRequestDictionary();
  const user = await getCurrentUser();
  const [tracks, progress] = await Promise.all([getTracks(), getProgress(user.id)]);
  const published = tracks.filter((item) => item.published);
  const track = published[0] ?? tracks[0];
  const counts = catalogCounts(track);
  const completion = track ? lessonCompletion(track, progress) : { done: 0, total: 0, percent: 0 };
  const recommendation =
    track && progress.intake ? recommendJourney(progress.intake, track.modules) : null;
  const recommended = track?.modules.find((mod) => mod.slug === recommendation?.startModuleSlug);

  return (
    <PageContainer className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/80 px-6 py-10 shadow-[var(--shadow-soft)] sm:px-10 sm:py-14">
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div className="space-y-5">
            <Badge variant="secondary" className="gap-1.5">
              <Sparkles className="size-3" />
              {dict.home.eyebrow}
            </Badge>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
              <span className="text-brand-gradient">{dict.home.title}</span>
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {dict.home.subtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/intake" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
                {progress.intake ? dict.home.continueJourney : dict.home.startQuiz}
                <ArrowRight />
              </Link>
              <Link
                href="/tracks"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4")}
              >
                {dict.home.browseTrack}
              </Link>
            </div>
          </div>
          {track ? (
            <Card className="surface-card border-0 bg-background/80">
              <CardHeader>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {dict.home.featuredTrack}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl">{tContent(track.title, locale)}</CardTitle>
                  <TrackAccessBadge track={track} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  {tContent(track.summary, locale)}
                </p>
                <div className="flex items-center gap-4">
                  <ProgressRing value={completion.percent} size={88} stroke={7} />
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{dict.home.yourProgress}</p>
                    <p className="text-muted-foreground">
                      {dict.home.completedLessons
                        .replace("{done}", String(completion.done))
                        .replace("{total}", String(completion.total))}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>

      {track ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">{dict.home.overviewTitle}</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                {dict.home.overviewBody}
              </p>
            </div>
            <Link
              href={`/tracks/${track.slug}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {dict.track.overview}
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {(
              [
                { label: dict.home.modules, value: counts.modules, Icon: BookOpen },
                { label: dict.home.videos, value: counts.lessons, Icon: Clapperboard },
                { label: dict.home.labs, value: counts.labs, Icon: FlaskConical },
                { label: dict.home.questions, value: counts.questions, Icon: Target },
              ] as const
            ).map(({ label, value, Icon }) => (
              <Card key={label} className="surface-card">
                <CardContent className="flex items-center gap-3 pt-1">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-2xl font-semibold tabular-nums">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {recommended ? (
            <Card className="interactive-card border-primary/20 bg-accent/40">
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <Badge>{dict.home.recommendedForYou}</Badge>
                  <h3 className="text-lg font-semibold">{tContent(recommended.title, locale)}</h3>
                  <p className="text-sm text-muted-foreground">
                    {tContent(recommended.summary, locale)}
                  </p>
                </div>
                <Link
                  href={`/tracks/${track.slug}/modules/${recommended.slug}`}
                  className={cn(buttonVariants(), "shrink-0")}
                >
                  {dict.home.continueLearning}
                </Link>
              </CardContent>
            </Card>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {track.modules
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((mod) => {
                const moduleProgress = moduleLessonCompletion(mod, progress);
                const isRecommended = recommended?.id === mod.id;
                return (
                  <Link
                    key={mod.id}
                    href={`/tracks/${track.slug}/modules/${mod.slug}`}
                    className="block"
                  >
                    <Card
                      className={cn(
                        "interactive-card h-full",
                        isRecommended && "ring-2 ring-primary/40",
                      )}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs text-muted-foreground">
                            {dict.studio.moduleLabel.replace("{n}", String(mod.sortOrder))}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <ModuleAccessBadge module={mod} />
                            {isRecommended ? (
                              <Badge>{dict.home.recommendedForYou}</Badge>
                            ) : null}
                          </div>
                        </div>
                        <CardTitle>{tContent(mod.title, locale)}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="line-clamp-3 text-sm text-muted-foreground">
                          {tContent(mod.summary, locale)}
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          <span>
                            {dict.track.videosCount.replace("{count}", String(mod.lessons.length))}
                          </span>
                          <span>·</span>
                          <span>
                            {dict.track.labsCount.replace("{count}", String(mod.lab ? 1 : 0))}
                          </span>
                          <span>·</span>
                          <span>
                            {dict.track.questionsCount.replace(
                              "{count}",
                              String(mod.questions.length),
                            )}
                          </span>
                        </div>
                        <Progress value={moduleProgress.percent} />
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </section>
      ) : null}

      {published.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">{dict.home.allTracks}</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{dict.home.tracksIntro}</p>
            </div>
            <Link href="/tracks" className={cn(buttonVariants({ variant: "outline" }))}>
              {dict.home.browseTrack}
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {published.map((item) => (
              <Link key={item.id} href={`/tracks/${item.slug}`} className="block">
                <Card className="interactive-card h-full">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{tContent(item.title, locale)}</CardTitle>
                      <TrackAccessBadge track={item} />
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm leading-6 text-muted-foreground">
                    {tContent(item.summary, locale)}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">{dict.home.whyTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            [dict.home.why1Title, dict.home.why1Body],
            [dict.home.why2Title, dict.home.why2Body],
            [dict.home.why3Title, dict.home.why3Body],
          ].map(([title, body]) => (
            <Card key={title} className="surface-card">
              <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">{body}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </PageContainer>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <HomeContent />
    </Suspense>
  );
}
