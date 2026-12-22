"use client";

import { youtubeEmbedUrl, PRIME_AMIGOS_CHANNEL_URL } from "@/lib/youtube";
import { useLocale } from "@/components/layout/locale-provider";
import Link from "next/link";

export function YoutubePlayer({ url, title }: { url: string | null; title: string }) {
  const { dict } = useLocale();
  const embed = youtubeEmbedUrl(url);

  if (!embed) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-6">
        <h3 className="font-medium">{dict.lesson.videoMissingTitle}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{dict.lesson.videoMissingBody}</p>
        <p className="mt-2 text-sm text-muted-foreground">{dict.lesson.pasteHint}</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a
            className="underline underline-offset-4"
            href={PRIME_AMIGOS_CHANNEL_URL}
            target="_blank"
            rel="noreferrer"
          >
            {dict.lesson.openChannel}
          </a>
          <Link className="underline underline-offset-4" href="/admin">
            {dict.lesson.openAdmin}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.25rem] bg-zinc-950 p-1.5 shadow-2xl ring-1 ring-black/20">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={embed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
