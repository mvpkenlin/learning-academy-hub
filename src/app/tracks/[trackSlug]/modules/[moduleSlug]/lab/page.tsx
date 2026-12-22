import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LabChecklist } from "@/components/learning/lab-checklist";
import { getCurrentUser } from "@/lib/auth";
import { getRequestDictionary } from "@/lib/locale";
import { findModule, getProgress, getTrackBySlug } from "@/lib/store";
import { tContent } from "@/lib/types";

async function LabContent({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  const { trackSlug, moduleSlug } = await params;
  const { locale, dict } = await getRequestDictionary();
  const track = await getTrackBySlug(trackSlug);
  if (!track) notFound();
  const mod = findModule(track, moduleSlug);
  if (!mod?.lab) notFound();
  const user = await getCurrentUser();
  const progress = await getProgress(user.id);

  return (
    <div className="space-y-6">
      <Link
        href={`/tracks/${track.slug}/modules/${mod.slug}`}
        className="text-sm underline underline-offset-4"
      >
        {tContent(mod.title, locale)}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold">{tContent(mod.lab.title, locale)}</h1>
        <p className="mt-2 text-muted-foreground">{tContent(mod.lab.summary, locale)}</p>
      </div>
      <LabChecklist
        lab={mod.lab}
        initialChecked={progress.labCheckpoints[mod.lab.id] ?? []}
      />
      <p className="text-sm text-muted-foreground">{dict.lab.checkpoints}</p>
    </div>
  );
}

export default function LabPage({
  params,
}: {
  params: Promise<{ trackSlug: string; moduleSlug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <LabContent params={params} />
    </Suspense>
  );
}
