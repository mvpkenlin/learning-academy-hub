"use client";

import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/layout/locale-provider";
import type { Locale } from "@/lib/types";

const OPTIONS: { id: Locale; label: string }[] = [
  { id: "zh-Hant", label: "繁中" },
  { id: "zh-Hans", label: "简中" },
  { id: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { locale, setLocale, dict } = useLocale();

  return (
    <div
      className="flex items-center gap-0.5 rounded-xl border border-border/80 bg-background/80 p-0.5 shadow-sm"
      role="group"
      aria-label={dict.nav.language}
    >
      {OPTIONS.map((option) => (
        <Button
          key={option.id}
          type="button"
          size="sm"
          variant={locale === option.id ? "default" : "ghost"}
          onClick={() => void setLocale(option.id)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
