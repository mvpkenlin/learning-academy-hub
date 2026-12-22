"use client";

import { GraduationCap } from "lucide-react";
import { useBranding } from "@/components/layout/branding-provider";
import { cn } from "cn";

export function BrandMark({
  size = "md",
  logoDataUrl,
  className,
}: {
  size?: "sm" | "md";
  logoDataUrl?: string | null;
  className?: string;
}) {
  const branding = useBranding();
  const src = logoDataUrl === undefined ? branding.logoDataUrl : logoDataUrl;
  const box = size === "sm" ? "size-8 rounded-lg" : "size-9 rounded-xl";
  const icon = size === "sm" ? "size-4" : "size-4.5";

  if (src) {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden bg-card shadow-sm ring-1 ring-border/80",
          box,
          className,
        )}
      >
        {/* Data URLs are stored locally; next/image is unnecessary here. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="size-full object-contain p-0.5" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "brand-gradient flex shrink-0 items-center justify-center text-white shadow-sm",
        box,
        className,
      )}
    >
      <GraduationCap className={icon} />
    </span>
  );
}
