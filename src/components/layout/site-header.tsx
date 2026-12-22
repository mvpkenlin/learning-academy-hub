"use client";

import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useLocale } from "@/components/layout/locale-provider";

export function SiteHeader() {
  const { dict } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">
            {dict.brand.org}
          </p>
          <p className="truncate text-xs text-muted-foreground">{dict.brand.name}</p>
        </Link>
        <nav className="hidden items-center gap-4 text-sm md:flex">
          <Link href="/" className="hover:text-primary">
            {dict.nav.home}
          </Link>
          <Link href="/tracks/practical-ai-skills" className="hover:text-primary">
            {dict.nav.tracks}
          </Link>
          <Link href="/intake" className="hover:text-primary">
            {dict.nav.intake}
          </Link>
          <Link href="/admin" className="hover:text-primary">
            {dict.nav.admin}
          </Link>
        </nav>
        <LanguageSwitcher />
      </div>
      <nav className="flex gap-3 overflow-x-auto border-t border-border/60 px-4 py-2 text-sm md:hidden">
        <Link href="/">{dict.nav.home}</Link>
        <Link href="/tracks/practical-ai-skills">{dict.nav.tracks}</Link>
        <Link href="/intake">{dict.nav.intake}</Link>
        <Link href="/admin">{dict.nav.admin}</Link>
      </nav>
    </header>
  );
}
