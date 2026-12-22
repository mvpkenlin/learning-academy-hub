"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/layout/locale-provider";
import type { Track } from "@/lib/types";

export function TrackAccessBadge({
  track,
}: {
  track: Pick<Track, "accessType" | "priceLabel">;
}) {
  const { dict } = useLocale();
  if (track.accessType === "PAID") {
    return (
      <Badge variant="secondary">
        {dict.access.paid}
        {track.priceLabel ? ` · ${track.priceLabel}` : ""}
      </Badge>
    );
  }
  return <Badge>{dict.access.free}</Badge>;
}
