"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/components/layout/locale-provider";
import { deriveTrackAccessSummary, formatTrackAccessSummary } from "@/lib/access";
import { tContent, type Enrollment, type Learner, type Track } from "@/lib/types";

interface LearnersPayload {
  learners: Learner[];
  enrollments: Enrollment[];
  kpis: { totalLearners: number; active28d: number; paidEnrollments: number };
}

function formatDate(value: string, locale: string) {
  return new Date(value).toLocaleDateString(locale === "en" ? "en-GB" : locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AdminLearners({ tracks }: { tracks: Track[] }) {
  const { dict, locale } = useLocale();
  const [data, setData] = useState<LearnersPayload | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function reload() {
    const res = await fetch("/api/admin/learners");
    setData((await res.json()) as LearnersPayload);
  }

  useEffect(() => {
    void fetch("/api/admin/learners")
      .then((res) => res.json())
      .then((payload: LearnersPayload) => setData(payload));
  }, []);

  const selected = data?.learners.find((item) => item.id === selectedId) ?? null;
  const selectedEnrollments =
    data?.enrollments.filter((item) => item.learnerId === selectedId) ?? [];

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (data?.learners ?? []).filter((learner) => {
      if (status !== "all" && learner.status !== status) return false;
      if (!needle) return true;
      return (
        learner.name.toLowerCase().includes(needle) ||
        learner.email.toLowerCase().includes(needle)
      );
    });
  }, [data, query, status]);

  async function patch(body: Record<string, string>) {
    if (!selected) return;
    await fetch(`/api/admin/learners/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    await reload();
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">{dict.common.loading}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [dict.admin.kpiLearners, data.kpis.totalLearners],
          [dict.admin.kpiActive28, data.kpis.active28d],
          [dict.admin.kpiPaidEnrollments, data.kpis.paidEnrollments],
        ].map(([label, value]) => (
          <Card key={String(label)} className="surface-card">
            <CardHeader>
              <p className="text-xs text-muted-foreground">{label}</p>
              <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="surface-card">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>{dict.admin.learners}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dict.admin.searchLearners}
              className="w-56"
            />
            <select
              className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">{dict.admin.allStatuses}</option>
              <option value="ACTIVE">{dict.admin.statusActive}</option>
              <option value="SUSPENDED">{dict.admin.statusSuspended}</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{dict.admin.noLearners}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3">{dict.auth.name}</th>
                    <th className="py-2 pr-3">{dict.auth.email}</th>
                    <th className="py-2 pr-3">{dict.admin.registeredDate}</th>
                    <th className="py-2 pr-3">{dict.admin.lastActive}</th>
                    <th className="py-2 pr-3">{dict.admin.enrolledTracks}</th>
                    <th className="py-2">{dict.admin.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((learner) => {
                    const enrolled = data.enrollments.filter(
                      (item) => item.learnerId === learner.id,
                    );
                    return (
                      <tr
                        key={learner.id}
                        className="cursor-pointer border-t border-border/70 hover:bg-muted/50"
                        onClick={() => setSelectedId(learner.id)}
                      >
                        <td className="py-2 pr-3 font-medium">{learner.name}</td>
                        <td className="py-2 pr-3">{learner.email}</td>
                        <td className="py-2 pr-3">{formatDate(learner.createdAt, locale)}</td>
                        <td className="py-2 pr-3">{formatDate(learner.lastActiveAt, locale)}</td>
                        <td className="py-2 pr-3">{enrolled.length}</td>
                        <td className="py-2">
                          <Badge variant={learner.status === "ACTIVE" ? "secondary" : "outline"}>
                            {learner.status === "ACTIVE"
                              ? dict.admin.statusActive
                              : dict.admin.statusSuspended}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent>
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.learnerDetails}</SheetTitle>
                <SheetDescription>{selected.email}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4">
                <div>
                  <p className="text-lg font-semibold">{selected.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {dict.admin.registeredDate}: {formatDate(selected.createdAt, locale)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {dict.admin.lastActive}: {formatDate(selected.lastActiveAt, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={selected.status === "ACTIVE"}
                    onCheckedChange={(checked) =>
                      void patch({ status: checked ? "ACTIVE" : "SUSPENDED" })
                    }
                  />
                  <span className="text-sm">
                    {selected.status === "ACTIVE"
                      ? dict.admin.statusActive
                      : dict.admin.statusSuspended}
                  </span>
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-medium">{dict.admin.paidModules}</p>
                  {tracks.map((track) => {
                    const paidModules = track.modules.filter((mod) => mod.accessType === "PAID");
                    const grantedCount = paidModules.filter((mod) =>
                      selectedEnrollments.some((item) => item.moduleId === mod.id),
                    ).length;
                    return (
                      <div key={track.id} className="space-y-2 rounded-xl border border-border p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">{tContent(track.title, locale)}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatTrackAccessSummary(deriveTrackAccessSummary(track.modules), {
                                free: dict.access.free,
                                paid: dict.access.paid,
                                freemium: dict.access.freemium,
                                freePaidCounts: dict.access.freePaidSummary,
                              })}
                            </p>
                          </div>
                          {paidModules.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => void patch({ grantPaidTrackId: track.id })}
                              >
                                {dict.admin.grantAllPaid}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => void patch({ revokePaidTrackId: track.id })}
                              >
                                {dict.admin.revokeAllPaid}
                              </Button>
                            </div>
                          ) : null}
                        </div>
                        {paidModules.map((mod) => {
                          const enrolled = selectedEnrollments.some(
                            (item) => item.moduleId === mod.id,
                          );
                          return (
                            <div
                              key={mod.id}
                              className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2"
                            >
                              <div>
                                <p className="text-sm">{tContent(mod.title, locale)}</p>
                                <p className="text-xs text-muted-foreground">
                                  {dict.access.paid}
                                  {mod.priceLabel ? ` · ${mod.priceLabel}` : ""}
                                </p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant={enrolled ? "outline" : "default"}
                                onClick={() =>
                                  void patch(
                                    enrolled
                                      ? { revokeModuleId: mod.id }
                                      : { grantModuleId: mod.id },
                                  )
                                }
                              >
                                {enrolled ? dict.admin.revokeAccess : dict.admin.grantAccess}
                              </Button>
                            </div>
                          );
                        })}
                        {paidModules.length === 0 ? (
                          <p className="text-xs text-muted-foreground">{dict.access.free}</p>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            {grantedCount}/{paidModules.length} {dict.admin.paidModules}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
