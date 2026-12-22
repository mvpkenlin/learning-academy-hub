"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  FlaskConical,
  PanelLeftClose,
  PanelLeftOpen,
  Target,
} from "lucide-react";
import { CompleteLessonButton } from "@/components/learning/complete-lesson-button";
import { LabChecklist } from "@/components/learning/lab-checklist";
import { PracticeTest } from "@/components/learning/practice-test";
import { YoutubePlayer } from "@/components/learning/youtube-player";
import { useLocale } from "@/components/layout/locale-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tContent, type Lesson, type Module, type Track, type UserProgress } from "@/lib/types";
import { cn } from "cn";

type StudioTab = "overview" | "lab" | "practice";

export function LearningStudio({
  track,
  module,
  lesson,
  progress,
  initialTab,
}: {
  track: Track;
  module: Module;
  lesson: Lesson | null;
  progress: UserProgress;
  initialTab: StudioTab;
}) {
  const { dict, locale, t } = useLocale();
  const reduceMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileContentsOpen, setMobileContentsOpen] = useState(false);
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const lessons = useMemo(
    () => module.lessons.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    [module.lessons],
  );
  const activeLesson = lesson ?? lessons[0] ?? null;
  const index = activeLesson ? lessons.findIndex((item) => item.id === activeLesson.id) : -1;
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 ? lessons[index + 1] : null;

  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-4 px-3 py-4 lg:flex-row lg:px-4 lg:py-6">
      <aside
        className={cn(
          "surface-card order-2 shrink-0 rounded-2xl border border-border/80 bg-card/90 lg:order-1",
          collapsed ? "lg:w-[4.5rem]" : "lg:w-72",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3 py-3">
          {!collapsed ? (
            <p className="text-sm font-medium">{dict.studio.contents}</p>
          ) : (
            <span className="sr-only">{dict.studio.contents}</span>
          )}
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="lg:hidden"
            aria-label={mobileContentsOpen ? dict.studio.collapseSidebar : dict.studio.expandSidebar}
            onClick={() => setMobileContentsOpen((value) => !value)}
          >
            {mobileContentsOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            aria-label={collapsed ? dict.studio.expandSidebar : dict.studio.collapseSidebar}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>
        <div
          className={cn(
            "max-h-[40vh] overflow-y-auto p-2 lg:max-h-[calc(100vh-10rem)]",
            !mobileContentsOpen && "hidden lg:block",
            collapsed && "lg:hidden",
          )}
        >
          {track.modules
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((mod) => (
              <div key={mod.id} className="mb-3">
                <p
                  className={cn(
                    "px-2 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
                    collapsed && "lg:hidden",
                  )}
                >
                  {t(dict.studio.moduleLabel, { n: mod.sortOrder })} · {tContent(mod.title, locale)}
                </p>
                <div className="space-y-1">
                  {mod.lessons
                    .slice()
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((item) => {
                      const done = progress.completedLessonIds.includes(item.id);
                      const active = activeLesson?.id === item.id && mod.id === module.id;
                      return (
                        <Link
                          key={item.id}
                          href={`/tracks/${track.slug}/modules/${mod.slug}/lessons/${item.slug}`}
                          title={tContent(item.title, locale)}
                          className={cn(
                            "flex items-center gap-2 rounded-xl px-2 py-2 text-sm transition-colors",
                            active ? "bg-accent text-accent-foreground" : "hover:bg-muted",
                            collapsed && "lg:justify-center",
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="size-4 shrink-0 text-primary" />
                          ) : (
                            <Clapperboard className="size-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className={cn("line-clamp-2", collapsed && "lg:hidden")}>
                            {tContent(item.title, locale)}
                          </span>
                        </Link>
                      );
                    })}
                  {mod.lab ? (
                    <Link
                      href={`/tracks/${track.slug}/modules/${mod.slug}/lab`}
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-muted",
                        initialTab === "lab" && mod.id === module.id && "bg-accent",
                        collapsed && "lg:justify-center",
                      )}
                    >
                      <FlaskConical className="size-4 shrink-0 text-muted-foreground" />
                      <span className={cn(collapsed && "lg:hidden")}>{dict.studio.lab}</span>
                    </Link>
                  ) : null}
                  <Link
                    href={`/tracks/${track.slug}/modules/${mod.slug}/practice`}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-muted",
                      initialTab === "practice" && mod.id === module.id && "bg-accent",
                      collapsed && "lg:justify-center",
                    )}
                  >
                    <Target className="size-4 shrink-0 text-muted-foreground" />
                    <span className={cn(collapsed && "lg:hidden")}>{dict.studio.practice}</span>
                  </Link>
                </div>
              </div>
            ))}
        </div>
      </aside>

      <div className="order-1 min-w-0 flex-1 space-y-4 lg:order-2">
        <div className="space-y-2">
          <Link
            href={`/tracks/${track.slug}/modules/${module.slug}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {tContent(module.title, locale)}
          </Link>
          <h1 className="text-2xl font-semibold sm:text-3xl">
            {activeLesson
              ? tContent(activeLesson.title, locale)
              : tContent(module.title, locale)}
          </h1>
          {activeLesson ? (
            <p className="text-sm text-muted-foreground">{tContent(activeLesson.summary, locale)}</p>
          ) : null}
        </div>

        {activeLesson && tab !== "practice" ? (
          <YoutubePlayer url={activeLesson.youtubeUrl} title={tContent(activeLesson.title, locale)} />
        ) : null}

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as StudioTab)}
          className="gap-4"
        >
          <TabsList className="h-auto w-full flex-wrap justify-start sm:w-fit">
            <TabsTrigger value="overview">{dict.studio.overview}</TabsTrigger>
            {module.lab ? <TabsTrigger value="lab">{dict.studio.lab}</TabsTrigger> : null}
            <TabsTrigger value="practice">{dict.studio.practice}</TabsTrigger>
          </TabsList>
              <TabsContent value="overview" className="space-y-6">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                {activeLesson ? (
                  <>
                    <section className="grid gap-4 lg:grid-cols-2">
                      <div className="surface-card rounded-2xl border border-border/80 bg-card p-4">
                        <h2 className="mb-3 font-semibold">{dict.lesson.takeaways}</h2>
                        <ul className="space-y-2 text-sm leading-6">
                          {activeLesson.takeaways.map((item, i) => (
                            <li key={i} className="flex gap-2">
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                              <span>{tContent(item, locale)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="surface-card rounded-2xl border border-border/80 bg-card p-4">
                        <h2 className="mb-3 font-semibold">{dict.lesson.timestamps}</h2>
                        <ul className="space-y-2 text-sm">
                          {activeLesson.timestamps.map((stamp) => (
                            <li key={stamp.time} className="flex gap-3">
                              <span className="font-mono text-xs text-primary">{stamp.time}</span>
                              <span>{tContent(stamp.label, locale)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                    <section className="surface-card rounded-2xl border border-border/80 bg-card p-4">
                      <h2 className="mb-2 font-semibold">{dict.lesson.notes}</h2>
                      <p className="text-sm leading-7 text-muted-foreground">
                        {tContent(activeLesson.readingNotes, locale)}
                      </p>
                    </section>
                    <div className="flex flex-wrap items-center gap-3">
                      <CompleteLessonButton
                        lessonId={activeLesson.id}
                        initiallyComplete={progress.completedLessonIds.includes(activeLesson.id)}
                      />
                      {prev ? (
                        <Link
                          href={`/tracks/${track.slug}/modules/${module.slug}/lessons/${prev.slug}`}
                          className={cn(buttonVariants({ variant: "outline" }))}
                        >
                          <ChevronLeft />
                          {dict.lesson.prevLesson}
                        </Link>
                      ) : null}
                      {next ? (
                        <Link
                          href={`/tracks/${track.slug}/modules/${module.slug}/lessons/${next.slug}`}
                          className={cn(buttonVariants({ variant: "outline" }))}
                        >
                          {dict.lesson.nextLesson}
                          <ChevronRight />
                        </Link>
                      ) : module.lab ? (
                        <Link
                          href={`/tracks/${track.slug}/modules/${module.slug}/lab`}
                          className={cn(buttonVariants({ variant: "outline" }))}
                        >
                          {dict.module.openLab}
                        </Link>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">{dict.admin.empty}</p>
                )}
                </motion.div>
              </TabsContent>
              <TabsContent value="lab">
                {module.lab ? (
                  <LabChecklist
                    lab={module.lab}
                    initialChecked={progress.labCheckpoints[module.lab.id] ?? []}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">{dict.admin.empty}</p>
                )}
              </TabsContent>
              <TabsContent value="practice">
                <PracticeTest moduleId={module.id} questions={module.questions} />
              </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
