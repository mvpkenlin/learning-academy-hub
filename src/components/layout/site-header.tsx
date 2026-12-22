"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useLocale } from "@/components/layout/locale-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const LINKS = [
  { href: "/", key: "home" as const },
  { href: "/tracks/practical-ai-skills", key: "tracks" as const },
  { href: "/intake", key: "intake" as const },
  { href: "/admin", key: "admin" as const },
];

interface SessionUser {
  id: string;
  name: string;
  isAuthenticated: boolean;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function SiteHeader() {
  const { dict } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: { user: SessionUser }) => setUser(data.user))
      .catch(() => setUser(null));
  }, [pathname]);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser({ id: "guest", name: "Guest", isAuthenticated: false });
    router.push("/");
    router.refresh();
  }

  const signedIn = Boolean(user?.isAuthenticated);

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
          {signedIn && user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex items-center gap-2 rounded-full border border-border bg-background/80 px-2 py-1 text-xs">
                <span className="brand-gradient flex size-6 items-center justify-center rounded-full text-[10px] font-semibold text-white">
                  {initials(user.name)}
                </span>
                <span className="max-w-28 truncate font-medium">{user.name}</span>
              </span>
              <Button type="button" variant="outline" size="sm" onClick={() => void signOut()}>
                {dict.nav.signOut}
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                {dict.nav.signIn}
              </Link>
              <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
                {dict.nav.register}
              </Link>
            </div>
          )}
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
            {signedIn && user ? (
              <>
                <p className="px-3 py-2 text-sm font-medium">{user.name}</p>
                <button
                  type="button"
                  className="rounded-lg px-3 py-2 text-left hover:bg-muted"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                >
                  {dict.nav.signOut}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>
                  {dict.nav.signIn}
                </Link>
                <Link href="/register" className="rounded-lg px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>
                  {dict.nav.register}
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
