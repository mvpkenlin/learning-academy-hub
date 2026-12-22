"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { PRIME_AMIGOS_CHANNEL_URL } from "@/lib/youtube";

export function SiteFooter() {
  const { dict } = useLocale();
  return (
    <footer className="mt-auto border-t border-border/80 px-4 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
        <p>{dict.footer.rights}</p>
        <a
          className="underline-offset-4 hover:text-foreground hover:underline"
          href={PRIME_AMIGOS_CHANNEL_URL}
          target="_blank"
          rel="noreferrer"
        >
          {dict.footer.channel}
        </a>
      </div>
    </footer>
  );
}
