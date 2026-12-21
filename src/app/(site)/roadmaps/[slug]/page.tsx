import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  ListChecks,
} from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { getRoadmapGroup } from "@/config/roadmaps";
import { difficultyLabel, formatMinutes, stageLabel } from "@/lib/format";
import { getRoadmapProgressMap } from "@/services/progress";
import { getRoadmapBySlug, listRoadmaps, type RoadmapSummary } from "@/services/roadmaps";
import { InlineAlert } from "@/components/ui/inline-alert";
import { RoadmapGroupView } from "@/components/roadmaps/roadmap-group-view";
import { ScrollToButton } from "@/components/ui/scroll-to-button";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const group = getRoadmapGroup(slug);
  if (group) {
    return { title: group.title, description: group.description };
  }
  const data = await getRoadmapBySlug(slug);
  if (!data) notFound();
  return {
    title: data.roadmap.title,
    description: data.roadmap.description,
  };
}

export default async function RoadmapDetailPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;

  const group = getRoadmapGroup(slug);
  if (group) {
    const [roadmaps, session] = await Promise.all([listRoadmaps(), getSession()]);
    const tracks = group.tracks
      .map((trackSlug) => roadmaps.find((roadmap) => roadmap.slug === trackSlug))
      .filter((roadmap): roadmap is RoadmapSummary => Boolean(roadmap));
    if (tracks.length === 0) notFound();
    const progressBySlug = session
      ? await getRoadmapProgressMap(session.user.id, tracks)
      : new Map<string, { completed: number; total: number; percent: number }>();
    return (
      <RoadmapGroupView
        group={group}
        tracks={tracks}
        progressBySlug={progressBySlug}
        signedIn={Boolean(session)}
      />
    );
  }

  const { error } = await searchParams;
  const session = await getSession();
  const data = await getRoadmapBySlug(slug, session?.user.id);
  if (!data) notFound();

  const allTopics = data.modules.flatMap((module) => module.topics);
  const firstTopic = allTopics[0] ?? null;
  const continueSlug =
    data.lastTopicSlug ??
    allTopics.find((topic) => !topic.completed)?.slug ??
    firstTopic?.slug ??
    null;
  const started = data.progress.completed > 0;

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide py-3 text-xs text-muted">
          <Link href="/roadmaps" className="transition-colors hover:text-accent">
            Roadmaps
          </Link>
          <span className="mx-2 text-line-strong">/</span>
          <span className="text-muted">{data.roadmap.title}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
                <span>{difficultyLabel(data.roadmap.difficulty)}</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.estimatedDuration}</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.moduleCount} modules</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.topicCount} topics</span>
              </div>
              <h1 className="h1 mt-4 max-w-3xl">{data.roadmap.title}</h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
                {data.roadmap.description}
              </p>
              <p className="mt-3 text-sm text-muted">{data.roadmap.audience}</p>
              {error ? (
                <div className="mt-5 max-w-xl">
                  <InlineAlert message={error} />
                </div>
              ) : null}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                {continueSlug ? (
                  <Link
                    href={`/topics/${continueSlug}`}
                    className="btn btn-primary btn-lg"
                  >
                    {started ? "Continue roadmap" : "Start learning"}{" "}
                    <ArrowRight size={15} />
                  </Link>
                ) : null}
                <Link href="/roadmaps" className="btn btn-lg">
                  <ArrowLeft size={14} /> All roadmaps
                </Link>
              </div>
            </div>

            <div className="rounded-[10px] border border-line bg-card p-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="eyebrow">Your progress</p>
                  <p className="mt-2 mono text-2xl leading-none">
                    {data.progress.percent}%
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {data.progress.completed}/{data.progress.total} topics
                </p>
              </div>
              <div className="progress mt-4">
                <span style={{ width: `${Math.max(2, data.progress.percent)}%` }} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                <div>
                  <p className="text-muted">Estimated reading</p>
                  <p className="mt-1 text-white">{formatMinutes(data.roadmap.totalMinutes)}</p>
                </div>
                <div>
                  <p className="text-muted">Saved topics</p>
                  <p className="mt-1 text-white">{data.savedTopicCount}</p>
                </div>
              </div>
              {!session ? (
                <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                  <Link
                    href={`/sign-in?next=/roadmaps/${data.roadmap.slug}`}
                    className="text-white underline decoration-accent-mid underline-offset-4"
                  >
                    Sign in
                  </Link>{" "}
                  to keep your place.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-[84px]">
              <p className="eyebrow mb-3">Modules</p>
              <nav className="border-l border-line">
                {data.modules.map((module, index) => (
                  <ScrollToButton
                    key={module.id}
                    targetId={`module-${module.id}`}
                    className="block w-full border-l border-transparent py-2 pl-3 text-left text-sm text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    <span className="mono mr-1.5 text-xs text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {module.title}
                  </ScrollToButton>
                ))}
              </nav>
              <div className="mt-6 border-t border-line pt-4">
                <div className="progress">
                  <span style={{ width: `${Math.max(2, data.progress.percent)}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {data.progress.completed} of {data.progress.total} topics complete
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-12">
            {data.modules.map((module, moduleIndex) => (
              <section key={module.id} id={`module-${module.id}`} className="scroll-mt-24">
                <div className="mb-4 border-b border-line pb-4">
                  <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.12em] text-muted">
                    <span>
                      Module {String(moduleIndex + 1).padStart(2, "0")} ·{" "}
                      {stageLabel(module.stage)}
                    </span>
                    <span className="mono">
                      {module.completed}/{module.total}
                    </span>
                  </div>
                  <h2 className="h2 mt-2.5">{module.title}</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                    {module.description}
                  </p>
                </div>
                <div className="divide-y divide-line border-y border-line">
                  {module.topics.map((topic, topicIndex) => (
                    <div
                      key={topic.id}
                      className="group flex items-start gap-4 py-4 transition-colors"
                    >
                      <span
                        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${
                          topic.completed
                            ? "border-[#43549b] bg-[#202024] text-[#a3b3ff]"
                            : "border-line text-muted"
                        }`}
                      >
                        {topic.completed ? <Check size={12} /> : topicIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/topics/${topic.slug}`}
                          className="block text-base font-medium leading-snug transition-colors hover:text-muted-strong"
                        >
                          {topic.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                          {topic.introduction}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={10} /> {topic.estimatedMinutes} min
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen size={10} /> {topic.resources.length} resources
                          </span>
                          {topic.exercise ? (
                            <span className="inline-flex items-center gap-1">
                              <ListChecks size={10} /> Exercise
                            </span>
                          ) : null}
                          {topic.project ? <span>Project</span> : null}
                        </div>
                      </div>
                      <Link
                        href={`/topics/${topic.slug}`}
                        aria-label={`Open ${topic.title}`}
                        className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded border border-line text-muted transition-colors group-hover:border-accent-deep group-hover:text-accent"
                      >
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
