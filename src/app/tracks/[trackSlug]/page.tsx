import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { recommendJourney } from "@/lib/intake";
import { getRequestDictionary } from "@/lib/locale";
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

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{dict.track.overview}</p>
        <h1 className="text-3xl font-semibold">{tContent(track.title, locale)}</h1>
        <p className="max-w-3xl text-muted-foreground">{tContent(track.summary, locale)}</p>
      </div>

      {recommendation ? (
        <Card>
          <CardHeader>
            <CardTitle>{dict.track.yourStart}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              {
                tContent(
                  track.modules.find((mod) => mod.slug === recommendation.startModuleSlug)
                    ?.title ?? track.title,
                  locale,
                )
              }
            </p>
            {rationale ? <p className="text-muted-foreground">{rationale}</p> : null}
            <Link href="/intake" className="underline underline-offset-4">
              {dict.track.retakeQuiz}
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p className="text-sm text-muted-foreground">{dict.track.noIntake}</p>
            <Link href="/intake" className={cn(buttonVariants())}>
              {dict.home.startQuiz}
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {track.modules
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((mod) => {
            const isStart = recommendation?.startModuleSlug === mod.slug;
            const isPriority = recommendation?.priorityModuleSlugs.includes(mod.slug);
            return (
              <Card key={mod.id} className={isStart ? "ring-2 ring-primary" : undefined}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>
                      {mod.sortOrder}. {tContent(mod.title, locale)}
                    </CardTitle>
                    {isStart ? <Badge>{dict.track.recommended}</Badge> : null}
                    {isPriority ? <Badge variant="secondary">{dict.track.priority}</Badge> : null}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {tContent(mod.summary, locale)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {dict.track.lessonsCount.replace("{count}", String(mod.lessons.length))}
                  </p>
                  <Link
                    href={`/tracks/${track.slug}/modules/${mod.slug}`}
                    className={cn(buttonVariants({ variant: "outline" }))}
                  >
                    {dict.track.openModule}
                  </Link>
                </CardContent>
              </Card>
            );
          })}
      </div>
    </div>
  );
}

export default function TrackPage({
  params,
}: {
  params: Promise<{ trackSlug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <TrackContent params={params} />
    </Suspense>
  );
}
