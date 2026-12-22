import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { getRequestDictionary } from "@/lib/locale";
import { getProgress, getTracks } from "@/lib/store";
import { tContent } from "@/lib/types";
import { cn } from "cn";

async function HomeContent() {
  const { locale, dict } = await getRequestDictionary();
  const user = await getCurrentUser();
  const [tracks, progress] = await Promise.all([getTracks(), getProgress(user.id)]);
  const track = tracks[0];

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
        <div className="space-y-4">
          <Badge variant="secondary">{dict.home.eyebrow}</Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {dict.home.title}
          </h1>
          <p className="max-w-2xl text-muted-foreground">{dict.home.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/intake" className={cn(buttonVariants())}>
              {progress.intake ? dict.home.continueJourney : dict.home.startQuiz}
            </Link>
            <Link
              href="/tracks/practical-ai-skills"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {dict.home.browseTrack}
            </Link>
          </div>
        </div>
        {track ? (
          <Card>
            <CardHeader>
              <p className="text-xs text-muted-foreground">{dict.home.featuredTrack}</p>
              <CardTitle>{tContent(track.title, locale)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{tContent(track.summary, locale)}</p>
              <p>
                {track.modules.length} {dict.home.modules} ·{" "}
                {track.modules.reduce((sum, mod) => sum + mod.lessons.length, 0)}{" "}
                {dict.home.lessons}
              </p>
            </CardContent>
          </Card>
        ) : null}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          [dict.home.why1Title, dict.home.why1Body],
          [dict.home.why2Title, dict.home.why2Body],
          [dict.home.why3Title, dict.home.why3Body],
        ].map(([title, body]) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{body}</CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <HomeContent />
    </Suspense>
  );
}
