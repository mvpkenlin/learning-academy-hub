"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useLocale } from "@/components/layout/locale-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const LINKS = [
  { href: "/", key: "home" as const },
  { href: "/tracks/practical-ai-skills", key: "tracks" as const },
  { href: "/intake", key: "intake" as const },
  { href: "/admin", key: "admin" as const },
];

export function SiteHeader() {
  const { dict } = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-bar sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="brand-gradient flex size-9 items-center justify-center rounded-xl text-white shadow-sm">
            <GraduationCap className="size-4.5" />
          </span>
          <span className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">
              {dict.brand.org}
            </p>
            <p className="truncate text-xs text-muted-foreground">{dict.brand.name}</p>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {dict.nav[link.key]}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="md:hidden"
            aria-label={dict.nav.menu}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-border/60 px-4 py-3 md:hidden">
          <div className="mb-3 sm:hidden">
            <LanguageSwitcher />
          </div>
          <nav className="grid gap-1 text-sm">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                {dict.nav[link.key]}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
