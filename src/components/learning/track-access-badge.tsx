"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/layout/locale-provider";
import { deriveTrackAccessSummary, formatTrackAccessSummary } from "@/lib/access";
import type { Track } from "@/lib/types";

export function TrackAccessBadge({
  track,
}: {
  track: Pick<Track, "modules">;
}) {
  const { dict } = useLocale();
  const summary = deriveTrackAccessSummary(track.modules);
  const label = formatTrackAccessSummary(summary, {
    free: dict.access.free,
    paid: dict.access.paid,
    freemium: dict.access.freemium,
    freePaidCounts: dict.access.freePaidSummary,
  });
  return (
    <Badge variant={summary.kind === "FREE" ? "default" : "secondary"}>{label}</Badge>
  );
}
