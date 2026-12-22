import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { TrackAccessBadge } from "@/components/learning/track-access-badge";
import { getRequestDictionary } from "@/lib/locale";
import { catalogCounts } from "@/lib/progress-metrics";
import { getTracks } from "@/lib/store";
import { tContent } from "@/lib/types";
import { cn } from "cn";

async function TracksContent() {
  const { locale, dict } = await getRequestDictionary();
  const tracks = (await getTracks()).filter((track) => track.published);

  return (
    <PageContainer className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">{dict.access.tracksTitle}</h1>
        <p className="max-w-3xl text-muted-foreground">{dict.access.tracksSubtitle}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tracks.map((track) => {
          const counts = catalogCounts(track);
          return (
            <Card key={track.id} className="interactive-card h-full">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{tContent(track.title, locale)}</CardTitle>
                  <TrackAccessBadge track={track} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  {tContent(track.summary, locale)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {counts.modules} {dict.home.modules} · {counts.lessons} {dict.home.lessons}
                </p>
                <Link
                  href={`/tracks/${track.slug}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  {dict.track.overview}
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

export default function TracksPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <TracksContent />
    </Suspense>
  );
}
