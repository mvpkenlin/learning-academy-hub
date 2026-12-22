import { summarizeTrackAccess } from "@/lib/access";
import type {
  Enrollment,
  Learner,
  LearnerActivity,
  Track,
} from "@/lib/types";

export const ACTIVE_PRESETS = [
  "7d",
  "14d",
  "28d",
  "this_month",
  "last_month",
  "last_3m",
  "last_6m",
  "this_year",
  "custom",
] as const;

export type ActivePreset = (typeof ACTIVE_PRESETS)[number];

export interface DateWindow {
  start: Date;
  end: Date;
}

export interface ReportQuery {
  newStart?: string | null;
  newEnd?: string | null;
  activePreset?: string | null;
  activeStart?: string | null;
  activeEnd?: string | null;
  now?: Date;
}

export interface TrendPoint {
  key: string;
  label: string;
  newLearners: number;
  activeLearners: number;
}

export interface TrackBreakdownRow {
  trackId: string;
  slug: string;
  title: Track["title"];
  accessKind: "FREE" | "FREEMIUM" | "PAID";
  freeCount: number;
  paidCount: number;
  enrolledLearners: number;
  activeLearners: number;
  freeEnrollments: number;
  paidEnrollments: number;
}

export interface LearnerReport {
  generatedAt: string;
  totalLearners: number;
  newLearners: number;
  newRange: { start: string; end: string };
  activeLearners: number;
  activePercent: number;
  activeRange: { start: string; end: string; preset: ActivePreset };
  freeEnrollments: number;
  paidEnrollments: number;
  trend: TrendPoint[];
  tracks: TrackBreakdownRow[];
}

export function isActivePreset(value: string | null | undefined): value is ActivePreset {
  return !!value && (ACTIVE_PRESETS as readonly string[]).includes(value);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function parseDateInput(value: string, end = false): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return end ? endOfDay(date) : startOfDay(date);
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function resolveActiveWindow(
  preset: ActivePreset,
  now: Date,
  customStart?: string | null,
  customEnd?: string | null,
): DateWindow {
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (preset === "7d" || preset === "14d" || preset === "28d") {
    const days = preset === "7d" ? 7 : preset === "14d" ? 14 : 28;
    const start = startOfDay(new Date(todayStart));
    start.setDate(start.getDate() - (days - 1));
    return { start, end: todayEnd };
  }

  if (preset === "this_month") {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
      end: todayEnd,
    };
  }

  if (preset === "last_month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    return { start, end };
  }

  if (preset === "last_3m") {
    return { start: startOfDay(addMonths(todayStart, -3)), end: todayEnd };
  }

  if (preset === "last_6m") {
    return { start: startOfDay(addMonths(todayStart, -6)), end: todayEnd };
  }

  if (preset === "this_year") {
    return {
      start: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0),
      end: todayEnd,
    };
  }

  const start = customStart ? parseDateInput(customStart) : null;
  const end = customEnd ? parseDateInput(customEnd, true) : null;
  return {
    start: start ?? startOfDay(addMonths(todayStart, -1)),
    end: end ?? todayEnd,
  };
}

export function resolveNewLearnerWindow(
  now: Date,
  startValue?: string | null,
  endValue?: string | null,
): DateWindow {
  const fallback = resolveActiveWindow("28d", now);
  const start = startValue ? parseDateInput(startValue) : fallback.start;
  const end = endValue ? parseDateInput(endValue, true) : fallback.end;
  return {
    start: start ?? fallback.start,
    end: end ?? fallback.end,
  };
}

export function resolveReportWindows(query: ReportQuery): {
  now: Date;
  preset: ActivePreset;
  newWindow: DateWindow;
  activeWindow: DateWindow;
} {
  const now = query.now ?? new Date();
  const preset = isActivePreset(query.activePreset) ? query.activePreset : "28d";
  const newWindow = resolveNewLearnerWindow(now, query.newStart, query.newEnd);
  const activeWindow = resolveActiveWindow(
    preset,
    now,
    query.activeStart ?? query.newStart,
    query.activeEnd ?? query.newEnd,
  );
  return { now, preset, newWindow, activeWindow };
}

function inWindow(iso: string, window: DateWindow): boolean {
  const time = new Date(iso).getTime();
  return time >= window.start.getTime() && time <= window.end.getTime();
}

function uniqueLearnerIds(activities: LearnerActivity[], window: DateWindow): Set<string> {
  const ids = new Set<string>();
  for (const event of activities) {
    if (inWindow(event.createdAt, window)) ids.add(event.learnerId);
  }
  return ids;
}

function bucketSize(window: DateWindow): "day" | "week" | "month" {
  const days = Math.max(
    1,
    Math.round((window.end.getTime() - window.start.getTime()) / 86_400_000),
  );
  if (days <= 31) return "day";
  if (days <= 120) return "week";
  return "month";
}

function bucketKey(date: Date, size: "day" | "week" | "month"): string {
  if (size === "month") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  if (size === "week") {
    const start = startOfDay(date);
    const weekday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - weekday);
    return toDateInputValue(start);
  }
  return toDateInputValue(date);
}

function iterateBuckets(window: DateWindow, size: "day" | "week" | "month"): Date[] {
  const buckets: Date[] = [];
  const cursor = startOfDay(window.start);
  if (size === "week") {
    const weekday = (cursor.getDay() + 6) % 7;
    cursor.setDate(cursor.getDate() - weekday);
  }
  if (size === "month") {
    cursor.setDate(1);
  }
  while (cursor.getTime() <= window.end.getTime()) {
    buckets.push(new Date(cursor));
    if (size === "day") cursor.setDate(cursor.getDate() + 1);
    else if (size === "week") cursor.setDate(cursor.getDate() + 7);
    else cursor.setMonth(cursor.getMonth() + 1);
  }
  return buckets;
}

function moduleAccessMap(tracks: Track[]): Map<string, "FREE" | "PAID"> {
  const map = new Map<string, "FREE" | "PAID">();
  for (const track of tracks) {
    for (const mod of track.modules) {
      map.set(mod.id, mod.accessType === "PAID" ? "PAID" : "FREE");
    }
  }
  return map;
}

export function computeLearnerReport(input: {
  learners: Learner[];
  enrollments: Enrollment[];
  activities: LearnerActivity[];
  tracks: Track[];
  query?: ReportQuery;
}): LearnerReport {
  const { now, preset, newWindow, activeWindow } = resolveReportWindows(input.query ?? {});
  const newLearners = input.learners.filter((learner) =>
    inWindow(learner.createdAt, newWindow),
  ).length;
  const activeIds = uniqueLearnerIds(input.activities, activeWindow);
  const totalLearners = input.learners.length;
  const activeLearners = [...activeIds].filter((id) =>
    input.learners.some((learner) => learner.id === id),
  ).length;
  const accessByModule = moduleAccessMap(input.tracks);
  const freeEnrollments = input.enrollments.filter(
    (item) => accessByModule.get(item.moduleId) !== "PAID",
  ).length;
  const paidEnrollments = input.enrollments.filter(
    (item) => accessByModule.get(item.moduleId) === "PAID",
  ).length;

  const size = bucketSize(activeWindow);
  const buckets = iterateBuckets(activeWindow, size);
  const trend: TrendPoint[] = buckets.map((bucket) => {
    const key = bucketKey(bucket, size);
    const next = new Date(bucket);
    if (size === "day") next.setDate(next.getDate() + 1);
    else if (size === "week") next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    const slice: DateWindow = {
      start: bucket,
      end: new Date(Math.min(next.getTime() - 1, activeWindow.end.getTime())),
    };
    return {
      key,
      label: key,
      newLearners: input.learners.filter((learner) => inWindow(learner.createdAt, slice)).length,
      activeLearners: uniqueLearnerIds(input.activities, slice).size,
    };
  });

  const tracks: TrackBreakdownRow[] = input.tracks
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((track) => {
      const summary = summarizeTrackAccess(track);
      const trackEnrollments = input.enrollments.filter((item) => item.trackId === track.id);
      const enrolled = new Set(trackEnrollments.map((item) => item.learnerId));
      const active = new Set(
        input.activities
          .filter(
            (event) =>
              event.trackId === track.id &&
              inWindow(event.createdAt, activeWindow) &&
              enrolled.has(event.learnerId),
          )
          .map((event) => event.learnerId),
      );
      return {
        trackId: track.id,
        slug: track.slug,
        title: track.title,
        accessKind: summary.kind,
        freeCount: summary.freeCount,
        paidCount: summary.paidCount,
        enrolledLearners: enrolled.size,
        activeLearners: active.size,
        freeEnrollments: trackEnrollments.filter(
          (item) => accessByModule.get(item.moduleId) !== "PAID",
        ).length,
        paidEnrollments: trackEnrollments.filter(
          (item) => accessByModule.get(item.moduleId) === "PAID",
        ).length,
      };
    });

  return {
    generatedAt: now.toISOString(),
    totalLearners,
    newLearners,
    newRange: {
      start: toDateInputValue(newWindow.start),
      end: toDateInputValue(newWindow.end),
    },
    activeLearners,
    activePercent: totalLearners === 0 ? 0 : Math.round((activeLearners / totalLearners) * 1000) / 10,
    activeRange: {
      start: toDateInputValue(activeWindow.start),
      end: toDateInputValue(activeWindow.end),
      preset,
    },
    freeEnrollments,
    paidEnrollments,
    trend,
    tracks,
  };
}
