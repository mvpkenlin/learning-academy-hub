"use client";

import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/layout/locale-provider";
import type { Module } from "@/lib/types";

export function ModuleAccessBadge({
  module,
}: {
  module: Pick<Module, "accessType" | "priceLabel">;
}) {
  const { dict } = useLocale();
  if (module.accessType === "PAID") {
    return (
      <Badge variant="secondary" className="gap-1">
        <Lock className="size-3" />
        {dict.access.paid}
        {module.priceLabel ? ` · ${module.priceLabel}` : ""}
      </Badge>
    );
  }
  return <Badge>{dict.access.free}</Badge>;
}
