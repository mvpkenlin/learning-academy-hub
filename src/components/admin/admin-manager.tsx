"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/components/layout/locale-provider";
import { YoutubePlayer } from "@/components/learning/youtube-player";
import { loc, type Catalog, type LocalizedText, type Track } from "@/lib/types";
import { parseYoutubeUrl } from "@/lib/youtube";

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
    <div className="grid gap-2 md:grid-cols-3">
      <div>
        <Label>{labels[0]}</Label>
        <Input value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
      </div>
      <div>
        <Label>{labels[1]}</Label>
        <Input
          value={value["zh-Hant"]}
          onChange={(e) => onChange({ ...value, "zh-Hant": e.target.value })}
        />
      </div>
      <div>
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
  const { dict } = useLocale();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [trackId, setTrackId] = useState<string>("");
  const [moduleId, setModuleId] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    void fetch("/api/admin/catalog")
      .then((res) => res.json())
      .then((data: Catalog) => {
        setCatalog(data);
        setTrackId(data.tracks[0]?.id ?? "");
        setModuleId(data.tracks[0]?.modules[0]?.id ?? "");
      });
  }, []);

  const track = catalog?.tracks.find((item) => item.id === trackId) ?? null;
  const mod = track?.modules.find((item) => item.id === moduleId) ?? track?.modules[0] ?? null;

  const youtubePreview = useMemo(() => {
    return mod?.lessons[0]?.youtubeUrl ?? "";
  }, [mod]);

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
  }

  function createLesson() {
    if (!mod) return;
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
                  id: `les-${Date.now()}`,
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
  }

  function createQuestion() {
    if (!mod) return;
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
                  id: `q-${Date.now()}`,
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
  }

  if (!catalog) return <p>{dict.common.loading}</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => void save()}>
          {dict.admin.save}
        </Button>
        <Button type="button" variant="outline" onClick={createTrack}>
          {dict.admin.createTrack}
        </Button>
        {status ? <p className="self-center text-sm text-muted-foreground">{status}</p> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{dict.admin.tracks}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {catalog.tracks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTrackId(item.id);
                  setModuleId(item.modules[0]?.id ?? "");
                }}
                className={`block w-full rounded-md px-2 py-1.5 text-left text-sm ${
                  item.id === trackId ? "bg-muted" : "hover:bg-muted/60"
                }`}
              >
                {item.title.en}
              </button>
            ))}
          </CardContent>
        </Card>

        {track ? (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{dict.admin.tracks}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label>{dict.admin.slug}</Label>
                  <Input
                    value={track.slug}
                    onChange={(e) => updateTrack((current) => ({ ...current, slug: e.target.value }))}
                  />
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

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{dict.admin.modules}</CardTitle>
                <Button type="button" size="sm" variant="outline" onClick={createModule}>
                  {dict.admin.createModule}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {track.modules.map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      size="sm"
                      variant={item.id === mod?.id ? "default" : "outline"}
                      onClick={() => setModuleId(item.id)}
                    >
                      {item.title.en}
                    </Button>
                  ))}
                </div>
                {mod ? (
                  <div className="space-y-4">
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

                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{dict.admin.lessons}</h3>
                      <Button type="button" size="sm" variant="outline" onClick={createLesson}>
                        {dict.admin.createLesson}
                      </Button>
                    </div>
                    {mod.lessons.map((lesson) => (
                      <div key={lesson.id} className="space-y-2 rounded-lg border border-border p-3">
                        <LocalizedFields
                          kind="title"
                          value={lesson.title}
                          onChange={(title) =>
                            updateTrack((current) => ({
                              ...current,
                              modules: current.modules.map((item) =>
                                item.id !== mod.id
                                  ? item
                                  : {
                                      ...item,
                                      lessons: item.lessons.map((row) =>
                                        row.id === lesson.id ? { ...row, title } : row,
                                      ),
                                    },
                              ),
                            }))
                          }
                        />
                        <div>
                          <Label>{dict.admin.youtubeUrl}</Label>
                          <Input
                            value={lesson.youtubeUrl ?? ""}
                            placeholder="https://www.youtube.com/watch?v=..."
                            onChange={(e) =>
                              updateTrack((current) => ({
                                ...current,
                                modules: current.modules.map((item) =>
                                  item.id !== mod.id
                                    ? item
                                    : {
                                        ...item,
                                        lessons: item.lessons.map((row) =>
                                          row.id === lesson.id
                                            ? { ...row, youtubeUrl: e.target.value || null }
                                            : row,
                                        ),
                                      },
                                ),
                              }))
                            }
                          />
                          <p className="mt-1 text-xs text-muted-foreground">{dict.admin.youtubeHelp}</p>
                          {lesson.youtubeUrl && !parseYoutubeUrl(lesson.youtubeUrl) ? (
                            <p className="text-xs text-destructive">{dict.admin.invalidYoutube}</p>
                          ) : null}
                        </div>
                        <div>
                          <p className="mb-2 text-sm font-medium">{dict.admin.preview}</p>
                          <YoutubePlayer url={lesson.youtubeUrl} title={lesson.title.en} />
                        </div>
                      </div>
                    ))}

                    {mod.lab ? (
                      <div className="space-y-2">
                        <h3 className="font-medium">{dict.admin.lab}</h3>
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
                      </div>
                    ) : null}

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{dict.admin.questions}</h3>
                        <Button type="button" size="sm" variant="outline" onClick={createQuestion}>
                          {dict.admin.createQuestion}
                        </Button>
                      </div>
                      {mod.questions.map((question) => (
                        <div key={question.id} className="space-y-2 rounded-lg border border-border p-3">
                          <Label>{dict.admin.prompt}</Label>
                          <Textarea
                            value={question.prompt.en}
                            onChange={(e) =>
                              updateTrack((current) => ({
                                ...current,
                                modules: current.modules.map((item) =>
                                  item.id !== mod.id
                                    ? item
                                    : {
                                        ...item,
                                        questions: item.questions.map((row) =>
                                          row.id === question.id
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
                          <Label>{dict.admin.correctIndex}</Label>
                          <Input
                            type="number"
                            value={question.correctIndex}
                            onChange={(e) =>
                              updateTrack((current) => ({
                                ...current,
                                modules: current.modules.map((item) =>
                                  item.id !== mod.id
                                    ? item
                                    : {
                                        ...item,
                                        questions: item.questions.map((row) =>
                                          row.id === question.id
                                            ? { ...row, correctIndex: Number(e.target.value) }
                                            : row,
                                        ),
                                      },
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{dict.admin.empty}</p>
                )}
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
      <p className="sr-only">{youtubePreview}</p>
    </div>
  );
}
