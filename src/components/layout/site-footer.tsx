"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { PRIME_AMIGOS_CHANNEL_URL } from "@/lib/youtube";

export function SiteFooter() {
  const { dict } = useLocale();
  return (
    <footer className="mt-auto border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">
      <p>{dict.footer.rights}</p>
      <a
        className="mt-1 inline-block underline-offset-4 hover:underline"
        href={PRIME_AMIGOS_CHANNEL_URL}
        target="_blank"
        rel="noreferrer"
      >
        {dict.footer.channel}
      </a>
    </footer>
  );
}
