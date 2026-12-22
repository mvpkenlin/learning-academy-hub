"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/layout/locale-provider";
import {
  ACTIVE_PRESETS,
  resolveActiveWindow,
  toDateInputValue,
  type ActivePreset,
  type LearnerReport,
} from "@/lib/reports";
import { tContent } from "@/lib/types";
import { cn } from "cn";

const PRESET_LABEL = {
  "7d": "preset7d",
  "14d": "preset14d",
  "28d": "preset28d",
  this_month: "presetThisMonth",
  last_month: "presetLastMonth",
  last_3m: "presetLast3m",
  last_6m: "presetLast6m",
  this_year: "presetThisYear",
  custom: "presetCustom",
} as const;

function TrendChart({
  points,
  newLabel,
  activeLabel,
}: {
  points: LearnerReport["trend"];
  newLabel: string;
  activeLabel: string;
}) {
  const width = 640;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const max = Math.max(1, ...points.flatMap((point) => [point.newLearners, point.activeLearners]));
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const groupW = points.length > 0 ? innerW / points.length : innerW;
  const barW = Math.max(3, Math.min(14, groupW * 0.32));

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full text-foreground">
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          className="stroke-border"
        />
        {points.map((point, index) => {
          const x = padX + index * groupW + groupW / 2;
          const newH = (point.newLearners / max) * innerH;
          const activeH = (point.activeLearners / max) * innerH;
          return (
            <g key={point.key}>
              <rect
                x={x - barW - 1}
                y={height - padY - newH}
                width={barW}
                height={Math.max(newH, point.newLearners > 0 ? 2 : 0)}
                className="fill-primary/80"
                rx="2"
              />
              <rect
                x={x + 1}
                y={height - padY - activeH}
                width={barW}
                height={Math.max(activeH, point.activeLearners > 0 ? 2 : 0)}
                className="fill-chart-2"
                rx="2"
              />
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-primary" />
          {newLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-chart-2" />
          {activeLabel}
        </span>
      </div>
    </div>
  );
}

export function AdminReports() {
  const { dict, locale, t } = useLocale();
  const defaults = useMemo(() => {
    const window = resolveActiveWindow("28d", new Date());
    return {
      start: toDateInputValue(window.start),
      end: toDateInputValue(window.end),
    };
  }, []);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [preset, setPreset] = useState<ActivePreset>("28d");
  const [report, setReport] = useState<LearnerReport | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({
      newStart: startDate,
      newEnd: endDate,
      activePreset: preset,
      activeStart: startDate,
      activeEnd: endDate,
    });
    void fetch(`/api/admin/reports?${params.toString()}`)
      .then((res) => res.json())
      .then((data: LearnerReport) => setReport(data));
  }, [startDate, endDate, preset]);

  if (!report) {
    return <p className="text-sm text-muted-foreground">{dict.common.loading}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{dict.admin.reportsTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{dict.admin.reportsSubtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="surface-card">
          <CardHeader>
            <p className="text-xs text-muted-foreground">{dict.admin.kpiLearners}</p>
            <CardTitle className="text-3xl tabular-nums">{report.totalLearners}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="surface-card">
          <CardHeader>
            <p className="text-xs text-muted-foreground">{dict.admin.kpiNewLearners}</p>
            <CardTitle className="text-3xl tabular-nums">{report.newLearners}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {t(dict.admin.rangeSubtitle, report.newRange)}
            </p>
          </CardHeader>
        </Card>
        <Card className="surface-card">
          <CardHeader>
            <p className="text-xs text-muted-foreground">{dict.admin.kpiActiveLearners}</p>
            <CardTitle className="text-3xl tabular-nums">{report.activeLearners}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {t(dict.admin.ofTotal, { percent: report.activePercent })}
            </p>
          </CardHeader>
        </Card>
        <Card className="surface-card">
          <CardHeader>
            <p className="text-xs text-muted-foreground">{dict.admin.kpiFreePaid}</p>
            <CardTitle className="text-3xl tabular-nums">
              {report.freeEnrollments}/{report.paidEnrollments}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {t(dict.admin.freeCount, { count: report.freeEnrollments })} ·{" "}
              {t(dict.admin.paidCount, { count: report.paidEnrollments })}
            </p>
          </CardHeader>
        </Card>
      </div>

      <Card className="surface-card">
        <CardContent className="space-y-4 pt-1">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="report-start">{dict.admin.startDate}</Label>
              <Input
                id="report-start"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-end">{dict.admin.endDate}</Label>
              <Input
                id="report-end"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStartDate(defaults.start);
                setEndDate(defaults.end);
                setPreset("28d");
              }}
            >
              {dict.admin.resetRange}
            </Button>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">{dict.admin.activePeriod}</p>
            <div className="flex flex-wrap gap-2">
              {ACTIVE_PRESETS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPreset(item)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition-colors",
                    preset === item
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  {dict.admin[PRESET_LABEL[item]]}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="surface-card">
        <CardHeader>
          <CardTitle>{dict.admin.trendTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <TrendChart
            points={report.trend}
            newLabel={dict.admin.trendNew}
            activeLabel={dict.admin.trendActive}
          />
        </CardContent>
      </Card>

      <Card className="surface-card">
        <CardHeader>
          <CardTitle>{dict.admin.trackBreakdown}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3">{dict.admin.tracks}</th>
                  <th className="py-2 pr-3">{dict.admin.moduleAccess}</th>
                  <th className="py-2 pr-3">{dict.admin.enrolledCount}</th>
                  <th className="py-2">{dict.admin.activeInPeriod}</th>
                </tr>
              </thead>
              <tbody>
                {report.tracks.map((row) => (
                  <tr key={row.trackId} className="border-t border-border/70">
                    <td className="py-2 pr-3 font-medium">{tContent(row.title, locale)}</td>
                    <td className="py-2 pr-3">
                      <Badge variant={row.accessKind === "PAID" ? "secondary" : "outline"}>
                        {row.accessKind === "PAID"
                          ? dict.access.paid
                          : row.accessKind === "FREE"
                            ? dict.access.free
                            : dict.admin.trackAccessSummary
                                .replace("{free}", String(row.freeCount))
                                .replace("{paid}", String(row.paidCount))}
                      </Badge>
                    </td>
                    <td className="py-2 pr-3">
                      <p>{row.enrolledLearners}</p>
                      <p className="text-xs text-muted-foreground">
                        {dict.admin.freeCount.replace("{count}", String(row.freeEnrollments))} ·{" "}
                        {dict.admin.paidCount.replace("{count}", String(row.paidEnrollments))}
                      </p>
                    </td>
                    <td className="py-2">{row.activeLearners}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
