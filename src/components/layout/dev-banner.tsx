"use client";

import { useLocale } from "@/components/layout/locale-provider";

export function DevBanner({ show }: { show: boolean }) {
  const { dict } = useLocale();
  if (!show) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">
      {dict.banner.localPreview}
    </div>
  );
}
