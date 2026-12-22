"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/layout/locale-provider";
import { summarizeTrackAccess } from "@/lib/access";
import type { Track } from "@/lib/types";

export function TrackAccessBadge({
  track,
}: {
  track: Pick<Track, "modules">;
}) {
  const { dict, t } = useLocale();
  const summary = summarizeTrackAccess(track);
  if (summary.kind === "PAID") {
    return <Badge variant="secondary">{dict.access.paid}</Badge>;
  }
  if (summary.kind === "FREE") {
    return <Badge>{dict.access.free}</Badge>;
  }
  return (
    <Badge variant="outline">
      {t(dict.access.summaryFreePaid, {
        free: summary.freeCount,
        paid: summary.paidCount,
      })}
    </Badge>
  );
}
