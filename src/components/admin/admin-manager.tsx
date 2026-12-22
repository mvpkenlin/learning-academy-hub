"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Clapperboard,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Target,
  Users,
  ChartColumn,
} from "lucide-react";
import { BrandLogoSettings } from "@/components/admin/brand-logo-settings";
import { BrandMark } from "@/components/layout/brand-mark";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { YoutubePlayer } from "@/components/learning/youtube-player";
import { AdminLearners } from "@/components/admin/admin-learners";
import { AdminReports } from "@/components/admin/admin-reports";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/components/layout/locale-provider";
import { deriveTrackAccessSummary, formatTrackAccessSummary } from "@/lib/access";
import { loc, tContent, type Catalog, type LocalizedText, type Track } from "@/lib/types";
import { parseYoutubeUrl } from "@/lib/youtube";
import { cn } from "cn";

type AdminSection =
  | "overview"
  | "tracks"
  | "lessons"
  | "labs"
  | "questions"
  | "learners"
  | "reports"
  | "settings";

function LocalizedFields({
  kind,
  value,
  onChange,
}: {
  kind: "title" | "summary";
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
}) {
  const { dict } = useLocale();
  const labels =
    kind === "title"
      ? [dict.admin.titleEn, dict.admin.titleHant, dict.admin.titleHans]
      : [dict.admin.summaryEn, dict.admin.summaryHant, dict.admin.summaryHans];
  return (
    <div className="grid gap-3">
      <div className="space-y-1.5">
        <Label>{labels[0]}</Label>
        <Input value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>{labels[1]}</Label>
        <Input
          value={value["zh-Hant"]}
          onChange={(e) => onChange({ ...value, "zh-Hant": e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>{labels[2]}</Label>
        <Input
          value={value["zh-Hans"]}
          onChange={(e) => onChange({ ...value, "zh-Hans": e.target.value })}
        />
      </div>
    </div>
  );
}

export function AdminManager() {
  const { dict, locale } = useLocale();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [trackId, setTrackId] = useState<string>("");
  const [moduleId, setModuleId] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [section, setSection] = useState<AdminSection>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState("");
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editingLab, setEditingLab] = useState(false);
  const [editingTrack, setEditingTrack] = useState(false);
  const [editingModule, setEditingModule] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/catalog")
      .then((res) => res.json())
      .then((data: Catalog) => {
        const tracks = data.tracks.map((track) => ({
          ...track,
          modules: track.modules.map((mod) => ({
            ...mod,
            accessType: (mod.accessType === "PAID" ? "PAID" : "FREE") as Track["modules"][number]["accessType"],
            priceLabel: mod.priceLabel ?? null,
          })),
        }));
        setCatalog({ ...data, tracks });
        setTrackId(tracks[0]?.id ?? "");
        setModuleId(tracks[0]?.modules[0]?.id ?? "");
      });
  }, []);

  const track = catalog?.tracks.find((item) => item.id === trackId) ?? null;
  const mod = track?.modules.find((item) => item.id === moduleId) ?? track?.modules[0] ?? null;

  const kpis = useMemo(() => {
    const tracks = catalog?.tracks ?? [];
    const modules = tracks.flatMap((item) => item.modules);
    return {
      tracks: tracks.length,
      modules: modules.length,
      lessons: modules.reduce((sum, item) => sum + item.lessons.length, 0),
      labs: modules.filter((item) => item.lab).length,
      questions: modules.reduce((sum, item) => sum + item.questions.length, 0),
    };
  }, [catalog]);

  const lessons = useMemo(() => {
    const rows =
      track?.modules.flatMap((item) =>
        item.lessons.map((lesson) => ({ module: item, lesson })),
      ) ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(
      ({ module, lesson }) =>
        lesson.title.en.toLowerCase().includes(needle) ||
        module.title.en.toLowerCase().includes(needle) ||
        (lesson.youtubeUrl ?? "").toLowerCase().includes(needle),
    );
  }, [track, query]);

  const questions = useMemo(() => {
    const rows =
      track?.modules.flatMap((item) =>
        item.questions.map((question) => ({ module: item, question })),
      ) ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(
      ({ module, question }) =>
        question.prompt.en.toLowerCase().includes(needle) ||
        module.title.en.toLowerCase().includes(needle),
    );
  }, [track, query]);

  const editingLesson = lessons.find((row) => row.lesson.id === editingLessonId) ?? null;
  const editingQuestion = questions.find((row) => row.question.id === editingQuestionId) ?? null;

  function updateTrack(updater: (current: Track) => Track) {
    if (!catalog || !track) return;
    setCatalog({
      ...catalog,
      tracks: catalog.tracks.map((item) => (item.id === track.id ? updater(item) : item)),
    });
  }

  async function save() {
    if (!catalog) return;
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catalog),
    });
    setStatus(res.ok ? dict.admin.saved : dict.common.saveFailed);
  }

  function createTrack() {
    if (!catalog) return;
    const id = `track-${Date.now()}`;
    const next: Track = {
      id,
      slug: `new-track-${catalog.tracks.length + 1}`,
      title: loc("New track", "新軌道", "新轨道"),
      summary: loc("Describe this track.", "描述此軌道。", "描述此轨道。"),
      published: false,
      sortOrder: catalog.tracks.length + 1,
      modules: [],
    };
    setCatalog({ ...catalog, tracks: [...catalog.tracks, next] });
    setTrackId(id);
    setSection("tracks");
    setEditingTrack(true);
  }

  function createModule() {
    if (!track) return;
    const id = `mod-${Date.now()}`;
    updateTrack((current) => ({
      ...current,
      modules: [
        ...current.modules,
        {
          id,
          trackId: current.id,
          slug: `module-${current.modules.length + 1}`,
          title: loc("New module", "新單元", "新单元"),
          summary: loc("Module summary", "單元摘要", "单元摘要"),
          sortOrder: current.modules.length + 1,
          accessType: "FREE",
          priceLabel: null,
          lessons: [],
          lab: {
            id: `lab-${id}`,
            moduleId: id,
            title: loc("New lab", "新實驗", "新实验"),
            summary: loc("Lab summary", "實驗摘要", "实验摘要"),
            sandboxUrl: null,
            sandboxLabel: null,
            steps: [],
          },
          questions: [],
        },
      ],
    }));
    setModuleId(id);
    setEditingModule(true);
  }

  function createLesson() {
    if (!mod) return;
    const id = `les-${Date.now()}`;
    updateTrack((current) => ({
      ...current,
      modules: current.modules.map((item) =>
        item.id !== mod.id
          ? item
          : {
              ...item,
              lessons: [
                ...item.lessons,
                {
                  id,
                  moduleId: item.id,
                  slug: `lesson-${item.lessons.length + 1}`,
                  title: loc("New lesson", "新課堂", "新课程"),
                  summary: loc("Lesson summary", "課堂摘要", "课程摘要"),
                  youtubeUrl: null,
                  durationLabel: "—",
                  takeaways: [loc("Add a takeaway", "加入重點", "加入重点")],
                  timestamps: [],
                  readingNotes: loc("Reading notes", "閱讀筆記", "阅读笔记"),
                  sortOrder: item.lessons.length + 1,
                },
              ],
            },
      ),
    }));
    setEditingLessonId(id);
    setSection("lessons");
  }

  function createQuestion() {
    if (!mod) return;
    const id = `q-${Date.now()}`;
    updateTrack((current) => ({
      ...current,
      modules: current.modules.map((item) =>
        item.id !== mod.id
          ? item
          : {
              ...item,
              questions: [
                ...item.questions,
                {
                  id,
                  moduleId: item.id,
                  prompt: loc("New question", "新題目", "新题目"),
                  options: [
                    loc("Option A", "選項 A", "选项 A"),
                    loc("Option B", "選項 B", "选项 B"),
                    loc("Option C", "選項 C", "选项 C"),
                    loc("Option D", "選項 D", "选项 D"),
                  ],
                  correctIndex: 0,
                  explanation: loc("Explanation", "解說", "解说"),
                  topicTags: ["practice"],
                  sortOrder: item.questions.length + 1,
                },
              ],
            },
      ),
    }));
    setEditingQuestionId(id);
    setSection("questions");
  }

  const nav = [
    { id: "overview" as const, label: dict.admin.overview, icon: LayoutDashboard },
    { id: "tracks" as const, label: dict.admin.tracksModules, icon: BookOpen },
    { id: "lessons" as const, label: dict.admin.lessonsVideos, icon: Clapperboard },
    { id: "labs" as const, label: dict.admin.guidedLabs, icon: FlaskConical },
    { id: "questions" as const, label: dict.admin.practiceQuestions, icon: Target },
    { id: "learners" as const, label: dict.admin.learners, icon: Users },
    { id: "reports" as const, label: dict.admin.reports, icon: ChartColumn },
    { id: "settings" as const, label: dict.admin.settings, icon: Settings },
  ];

  if (!catalog) {
    return <p className="p-6 text-sm text-muted-foreground">{dict.common.loading}</p>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex",
          collapsed ? "w-[4.5rem]" : "w-64",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-4">
          {!collapsed ? (
            <div className="flex items-center gap-2">
              <BrandMark size="sm" />
              <div>
                <p className="text-sm font-semibold">{dict.brand.org}</p>
                <p className="text-[11px] text-muted-foreground">{dict.admin.title}</p>
              </div>
            </div>
          ) : (
            <BrandMark size="sm" className="mx-auto" />
          )}
        </div>
        <nav className="flex-1 space-y-1 px-2">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors",
                section === item.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover:bg-sidebar-accent/70",
                collapsed && "justify-center",
              )}
            >
              <item.icon className="size-4 shrink-0" />
              {!collapsed ? item.label : <span className="sr-only">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t border-sidebar-border p-2">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm hover:bg-sidebar-accent/70",
              collapsed && "justify-center",
            )}
          >
            <GraduationCap className="size-4" />
            {!collapsed ? dict.admin.learnerApp : <span className="sr-only">{dict.admin.learnerApp}</span>}
          </Link>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            {!collapsed ? dict.admin.collapseSidebar : null}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-bar sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="md:hidden"
              aria-label={dict.nav.menu}
              onClick={() => setMobileNav((value) => !value)}
            >
              <Menu />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{dict.admin.title}</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">{dict.admin.phaseNote}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <ThemeToggle />
            {section === "settings" || section === "learners" || section === "reports" ? null : (
              <Button type="button" onClick={() => void save()}>
                {dict.admin.save}
              </Button>
            )}
          </div>
        </header>

        {mobileNav ? (
          <div className="border-b border-border px-3 py-2 md:hidden">
            <div className="mb-2 sm:hidden">
              <LanguageSwitcher />
            </div>
            <div className="grid gap-1">
              {nav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    "rounded-lg px-3 py-2 text-left text-sm",
                    section === item.id ? "bg-accent" : "hover:bg-muted",
                  )}
                  onClick={() => {
                    setSection(item.id);
                    setMobileNav(false);
                  }}
                >
                  {item.label}
                </button>
              ))}
              <Link href="/" className="rounded-lg px-3 py-2 text-sm hover:bg-muted">
                {dict.admin.learnerApp}
              </Link>
            </div>
          </div>
        ) : null}

        <div className="space-y-6 p-4 sm:p-6">
          {section === "learners" ? <AdminLearners tracks={catalog.tracks} /> : null}
          {section === "reports" ? <AdminReports /> : null}
          {section !== "learners" && section !== "reports" ? (
          <>
          {section === "settings" ? null : (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.admin.search}
                className="pl-8"
              />
            </div>
            <select
              className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
              value={trackId}
              onChange={(e) => {
                const next = catalog.tracks.find((item) => item.id === e.target.value);
                setTrackId(e.target.value);
                setModuleId(next?.modules[0]?.id ?? "");
              }}
            >
              {catalog.tracks.map((item) => (
                <option key={item.id} value={item.id}>
                  {tContent(item.title, locale)}
                </option>
              ))}
            </select>
            <select
              className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
              value={mod?.id ?? ""}
              onChange={(e) => setModuleId(e.target.value)}
            >
              <option value="">{dict.admin.allModules}</option>
              {track?.modules.map((item) => (
                <option key={item.id} value={item.id}>
                  {tContent(item.title, locale)}
                </option>
              ))}
            </select>
            {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
          </div>
          )}

          {section === "settings" ? (
            <div className="space-y-4">
              <p className="max-w-3xl text-sm text-muted-foreground">{dict.admin.settingsSubtitle}</p>
              <BrandLogoSettings />
            </div>
          ) : null}

          {section === "overview" ? (
            <div className="space-y-6">
              <p className="max-w-3xl text-sm text-muted-foreground">{dict.admin.subtitle}</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  [dict.admin.kpiTracks, kpis.tracks],
                  [dict.admin.kpiModules, kpis.modules],
                  [dict.admin.kpiLessons, kpis.lessons],
                  [dict.admin.kpiLabs, kpis.labs],
                  [dict.admin.kpiQuestions, kpis.questions],
                ].map(([label, value]) => (
                  <Card key={String(label)} className="surface-card">
                    <CardHeader>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={createTrack}>
                  {dict.admin.createTrack}
                </Button>
                <Button type="button" variant="outline" onClick={createModule}>
                  {dict.admin.createModule}
                </Button>
                <Button type="button" variant="outline" onClick={createLesson}>
                  {dict.admin.createLesson}
                </Button>
                <Button type="button" variant="outline" onClick={createQuestion}>
                  {dict.admin.createQuestion}
                </Button>
              </div>
              {track ? (
                <Card className="surface-card">
                  <CardHeader>
                    <CardTitle>{tContent(track.title, locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 md:grid-cols-2">
                    {track.modules.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="rounded-xl border border-border p-3 text-left hover:bg-muted/60"
                        onClick={() => {
                          setModuleId(item.id);
                          setSection("tracks");
                        }}
                      >
                        <p className="font-medium">{tContent(item.title, locale)}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.lessons.length} {dict.admin.lessons} · {item.questions.length}{" "}
                          {dict.admin.questions}
                        </p>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              ) : null}
            </div>
          ) : null}

          {section === "tracks" && track ? (
            <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
              <Card className="surface-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">{dict.admin.tracks}</CardTitle>
                  <Button type="button" size="sm" variant="outline" onClick={createTrack}>
                    {dict.admin.createTrack}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-1">
                  {catalog.tracks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTrackId(item.id);
                        setModuleId(item.modules[0]?.id ?? "");
                      }}
                      className={cn(
                        "block w-full rounded-lg px-2 py-2 text-left text-sm",
                        item.id === trackId ? "bg-accent" : "hover:bg-muted",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span>{tContent(item.title, locale)}</span>
                        <Badge variant="outline">
                          {formatTrackAccessSummary(deriveTrackAccessSummary(item.modules), {
                            free: dict.access.free,
                            paid: dict.access.paid,
                            freemium: dict.access.freemium,
                            freePaidCounts: dict.access.freePaidSummary,
                          })}
                        </Badge>
                      </span>
                    </button>
                  ))}
                </CardContent>
              </Card>
              <div className="space-y-4">
                <Card className="surface-card">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle>{dict.admin.tracks}</CardTitle>
                      <Badge variant="outline">
                        {formatTrackAccessSummary(deriveTrackAccessSummary(track.modules), {
                          free: dict.access.free,
                          paid: dict.access.paid,
                          freemium: dict.access.freemium,
                          freePaidCounts: dict.access.freePaidSummary,
                        })}
                      </Badge>
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditingTrack(true)}>
                      {dict.admin.editTrack}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>{dict.admin.slug}</Label>
                      <Input
                        value={track.slug}
                        onChange={(e) =>
                          updateTrack((current) => ({ ...current, slug: e.target.value }))
                        }
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={track.published}
                        onCheckedChange={(checked) =>
                          updateTrack((current) => ({ ...current, published: Boolean(checked) }))
                        }
                      />
                      <span className="text-sm">
                        {track.published ? dict.admin.publishedYes : dict.admin.publishedNo}
                      </span>
                    </div>
                    <LocalizedFields
                      kind="title"
                      value={track.title}
                      onChange={(title) => updateTrack((current) => ({ ...current, title }))}
                    />
                    <LocalizedFields
                      kind="summary"
                      value={track.summary}
                      onChange={(summary) => updateTrack((current) => ({ ...current, summary }))}
                    />
                  </CardContent>
                </Card>
                <Card className="surface-card">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>{dict.admin.modules}</CardTitle>
                    <Button type="button" size="sm" variant="outline" onClick={createModule}>
                      {dict.admin.createModule}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="text-xs text-muted-foreground">
                          <tr>
                            <th className="py-2 pr-3">{dict.admin.modules}</th>
                            <th className="py-2 pr-3">{dict.admin.accessType}</th>
                            <th className="py-2 pr-3">{dict.admin.lessons}</th>
                            <th className="py-2">{dict.admin.questions}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {track.modules.map((item) => (
                            <tr
                              key={item.id}
                              className={cn(
                                "cursor-pointer border-t border-border/70",
                                item.id === mod?.id && "bg-accent/40",
                              )}
                              onClick={() => setModuleId(item.id)}
                            >
                              <td className="py-2 pr-3 font-medium">{tContent(item.title, locale)}</td>
                              <td className="py-2 pr-3">
                                <Badge variant={item.accessType === "PAID" ? "secondary" : "default"}>
                                  {item.accessType === "PAID" ? dict.access.paid : dict.access.free}
                                  {item.priceLabel ? ` · ${item.priceLabel}` : ""}
                                </Badge>
                              </td>
                              <td className="py-2 pr-3">{item.lessons.length}</td>
                              <td className="py-2">{item.questions.length}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {mod ? (
                      <div className="space-y-3 rounded-xl border border-border p-3">
                        <div className="flex justify-end">
                          <Button type="button" size="sm" variant="outline" onClick={() => setEditingModule(true)}>
                            {dict.admin.editModule}
                          </Button>
                        </div>
                        <div>
                          <Label>{dict.admin.slug}</Label>
                          <Input
                            value={mod.slug}
                            onChange={(e) =>
                              updateTrack((current) => ({
                                ...current,
                                modules: current.modules.map((item) =>
                                  item.id === mod.id ? { ...item, slug: e.target.value } : item,
                                ),
                              }))
                            }
                          />
                        </div>
                        <LocalizedFields
                          kind="title"
                          value={mod.title}
                          onChange={(title) =>
                            updateTrack((current) => ({
                              ...current,
                              modules: current.modules.map((item) =>
                                item.id === mod.id ? { ...item, title } : item,
                              ),
                            }))
                          }
                        />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">{dict.admin.empty}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : null}

          {section === "lessons" ? (
            <Card className="surface-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{dict.admin.lessonsVideos}</CardTitle>
                <Button type="button" size="sm" onClick={createLesson}>
                  {dict.admin.createLesson}
                </Button>
              </CardHeader>
              <CardContent>
                {lessons.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{dict.admin.noResults}</p>
                ) : (
                  <div className="space-y-2">
                    {lessons
                      .filter((row) => !moduleId || row.module.id === moduleId)
                      .map(({ module, lesson }) => (
                        <div
                          key={lesson.id}
                          className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="font-medium">{tContent(lesson.title, locale)}</p>
                            <p className="text-xs text-muted-foreground">
                              {tContent(module.title, locale)}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {lesson.youtubeUrl ?? "—"}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-9 shrink-0 self-start px-3 sm:self-center"
                            onClick={() => {
                              setModuleId(module.id);
                              setEditingLessonId(lesson.id);
                            }}
                          >
                            {dict.admin.edit}
                          </Button>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}

          {section === "labs" ? (
            <div className="grid gap-4 md:grid-cols-2">
              {(track?.modules ?? [])
                .filter((item) => !moduleId || item.id === moduleId)
                .map((item) => (
                  <Card key={item.id} className="surface-card">
                    <CardHeader>
                      <CardTitle className="text-base">
                        {tContent(item.lab?.title ?? item.title, locale)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {item.lab?.steps.length ?? 0} {dict.lab.checkpoints}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setModuleId(item.id);
                          setEditingLab(true);
                        }}
                      >
                        {dict.admin.edit}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : null}

          {section === "questions" ? (
            <Card className="surface-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{dict.admin.practiceQuestions}</CardTitle>
                <Button type="button" size="sm" onClick={createQuestion}>
                  {dict.admin.createQuestion}
                </Button>
              </CardHeader>
              <CardContent>
                {questions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{dict.admin.noResults}</p>
                ) : (
                  <div className="space-y-2">
                    {questions
                      .filter((row) => !moduleId || row.module.id === moduleId)
                      .map(({ module, question }) => (
                        <div
                          key={question.id}
                          className="flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium">{tContent(question.prompt, locale)}</p>
                            <p className="text-xs text-muted-foreground">
                              {tContent(module.title, locale)}
                            </p>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setModuleId(module.id);
                              setEditingQuestionId(question.id);
                            }}
                          >
                            {dict.admin.edit}
                          </Button>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}
          </>
          ) : null}
        </div>
      </div>

      <Sheet open={editingTrack && Boolean(track)} onOpenChange={(open) => !open && setEditingTrack(false)}>
        <SheetContent>
          {track ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.editTrack}</SheetTitle>
                <SheetDescription>{tContent(track.title, locale)}</SheetDescription>
              </SheetHeader>
              <div className="space-y-3">
                <div>
                  <Label>{dict.admin.slug}</Label>
                  <Input
                    value={track.slug}
                    onChange={(e) =>
                      updateTrack((current) => ({ ...current, slug: e.target.value }))
                    }
                  />
                </div>
                <LocalizedFields
                  kind="title"
                  value={track.title}
                  onChange={(title) => updateTrack((current) => ({ ...current, title }))}
                />
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={editingModule && Boolean(mod)} onOpenChange={(open) => !open && setEditingModule(false)}>
        <SheetContent>
          {mod ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.editModule}</SheetTitle>
                <SheetDescription>{tContent(mod.title, locale)}</SheetDescription>
              </SheetHeader>
              <div className="space-y-3">
                <div>
                  <Label>{dict.admin.slug}</Label>
                  <Input
                    value={mod.slug}
                    onChange={(e) =>
                      updateTrack((current) => ({
                        ...current,
                        modules: current.modules.map((item) =>
                          item.id === mod.id ? { ...item, slug: e.target.value } : item,
                        ),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{dict.admin.accessType}</Label>
                  <select
                    className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
                    value={mod.accessType ?? "FREE"}
                    onChange={(e) =>
                      updateTrack((current) => ({
                        ...current,
                        modules: current.modules.map((item) =>
                          item.id === mod.id
                            ? {
                                ...item,
                                accessType: e.target.value === "PAID" ? "PAID" : "FREE",
                                priceLabel: e.target.value === "PAID" ? item.priceLabel : null,
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    <option value="FREE">{dict.admin.freeModule}</option>
                    <option value="PAID">{dict.admin.paidModule}</option>
                  </select>
                </div>
                {mod.accessType === "PAID" ? (
                  <div className="space-y-1.5">
                    <Label>{dict.admin.priceLabel}</Label>
                    <Input
                      value={mod.priceLabel ?? ""}
                      placeholder="HK$800"
                      onChange={(e) =>
                        updateTrack((current) => ({
                          ...current,
                          modules: current.modules.map((item) =>
                            item.id === mod.id
                              ? { ...item, priceLabel: e.target.value || null }
                              : item,
                          ),
                        }))
                      }
                    />
                    <p className="text-xs text-muted-foreground">{dict.admin.priceLabelHelp}</p>
                  </div>
                ) : null}
                <LocalizedFields
                  kind="title"
                  value={mod.title}
                  onChange={(title) =>
                    updateTrack((current) => ({
                      ...current,
                      modules: current.modules.map((item) =>
                        item.id === mod.id ? { ...item, title } : item,
                      ),
                    }))
                  }
                />
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={Boolean(editingLesson)} onOpenChange={(open) => !open && setEditingLessonId(null)}>
        <SheetContent>
          {editingLesson ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.lessonsVideos}</SheetTitle>
                <SheetDescription>{tContent(editingLesson.module.title, locale)}</SheetDescription>
              </SheetHeader>
              <LocalizedFields
                kind="title"
                value={editingLesson.lesson.title}
                onChange={(title) =>
                  updateTrack((current) => ({
                    ...current,
                    modules: current.modules.map((item) =>
                      item.id !== editingLesson.module.id
                        ? item
                        : {
                            ...item,
                            lessons: item.lessons.map((row) =>
                              row.id === editingLesson.lesson.id ? { ...row, title } : row,
                            ),
                          },
                    ),
                  }))
                }
              />
              <div>
                <Label>{dict.admin.youtubeUrl}</Label>
                <Input
                  value={editingLesson.lesson.youtubeUrl ?? ""}
                  placeholder="https://www.youtube.com/watch?v=..."
                  onChange={(e) =>
                    updateTrack((current) => ({
                      ...current,
                      modules: current.modules.map((item) =>
                        item.id !== editingLesson.module.id
                          ? item
                          : {
                              ...item,
                              lessons: item.lessons.map((row) =>
                                row.id === editingLesson.lesson.id
                                  ? { ...row, youtubeUrl: e.target.value || null }
                                  : row,
                              ),
                            },
                      ),
                    }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">{dict.admin.youtubeHelp}</p>
                {editingLesson.lesson.youtubeUrl &&
                !parseYoutubeUrl(editingLesson.lesson.youtubeUrl) ? (
                  <p className="text-xs text-destructive">{dict.admin.invalidYoutube}</p>
                ) : null}
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">{dict.admin.preview}</p>
                <YoutubePlayer
                  url={editingLesson.lesson.youtubeUrl}
                  title={editingLesson.lesson.title.en}
                />
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={editingLab && Boolean(mod?.lab)} onOpenChange={(open) => !open && setEditingLab(false)}>
        <SheetContent>
          {mod?.lab ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.guidedLabs}</SheetTitle>
                <SheetDescription>{tContent(mod.title, locale)}</SheetDescription>
              </SheetHeader>
              <LocalizedFields
                kind="title"
                value={mod.lab.title}
                onChange={(title) =>
                  updateTrack((current) => ({
                    ...current,
                    modules: current.modules.map((item) =>
                      item.id === mod.id && item.lab
                        ? { ...item, lab: { ...item.lab, title } }
                        : item,
                    ),
                  }))
                }
              />
              {mod.lab.steps.map((step) => (
                <Textarea
                  key={step.id}
                  value={step.instruction.en}
                  onChange={(e) =>
                    updateTrack((current) => ({
                      ...current,
                      modules: current.modules.map((item) =>
                        item.id !== mod.id || !item.lab
                          ? item
                          : {
                              ...item,
                              lab: {
                                ...item.lab,
                                steps: item.lab.steps.map((row) =>
                                  row.id === step.id
                                    ? {
                                        ...row,
                                        instruction: {
                                          ...row.instruction,
                                          en: e.target.value,
                                        },
                                      }
                                    : row,
                                ),
                              },
                            },
                      ),
                    }))
                  }
                />
              ))}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  updateTrack((current) => ({
                    ...current,
                    modules: current.modules.map((item) =>
                      item.id !== mod.id || !item.lab
                        ? item
                        : {
                            ...item,
                            lab: {
                              ...item.lab,
                              steps: [
                                ...item.lab.steps,
                                {
                                  id: `step-${Date.now()}`,
                                  title: loc("New step", "新步驟", "新步骤"),
                                  instruction: loc("Describe the step", "描述步驟", "描述步骤"),
                                  snippet: null,
                                  expectedOutput: null,
                                },
                              ],
                            },
                          },
                    ),
                  }))
                }
              >
                {dict.admin.addStep}
              </Button>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet
        open={Boolean(editingQuestion)}
        onOpenChange={(open) => !open && setEditingQuestionId(null)}
      >
        <SheetContent>
          {editingQuestion ? (
            <>
              <SheetHeader>
                <SheetTitle>{dict.admin.practiceQuestions}</SheetTitle>
                <SheetDescription>{tContent(editingQuestion.module.title, locale)}</SheetDescription>
              </SheetHeader>
              <div>
                <Label>{dict.admin.prompt}</Label>
                <Textarea
                  value={editingQuestion.question.prompt.en}
                  onChange={(e) =>
                    updateTrack((current) => ({
                      ...current,
                      modules: current.modules.map((item) =>
                        item.id !== editingQuestion.module.id
                          ? item
                          : {
                              ...item,
                              questions: item.questions.map((row) =>
                                row.id === editingQuestion.question.id
                                  ? {
                                      ...row,
                                      prompt: { ...row.prompt, en: e.target.value },
                                    }
                                  : row,
                              ),
                            },
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <Label>{dict.admin.correctIndex}</Label>
                <Input
                  type="number"
                  value={editingQuestion.question.correctIndex}
                  onChange={(e) =>
                    updateTrack((current) => ({
                      ...current,
                      modules: current.modules.map((item) =>
                        item.id !== editingQuestion.module.id
                          ? item
                          : {
                              ...item,
                              questions: item.questions.map((row) =>
                                row.id === editingQuestion.question.id
                                  ? { ...row, correctIndex: Number(e.target.value) }
                                  : row,
                              ),
                            },
                      ),
                    }))
                  }
                />
              </div>
              <Badge variant="outline">{editingQuestion.question.topicTags.join(", ")}</Badge>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
