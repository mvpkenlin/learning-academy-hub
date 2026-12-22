"use client";

import { useLocale } from "@/components/layout/locale-provider";

export function DevBanner({ show }: { show: boolean }) {
  const { dict } = useLocale();
  if (!show) return null;
  return (
    <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-1.5 text-center text-xs text-amber-950 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
      {dict.banner.localPreview}
    </div>
  );
}
