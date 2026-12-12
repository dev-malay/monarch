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
import { difficultyLabel, formatMinutes, stageLabel } from "@/lib/format";
import { getRoadmapBySlug } from "@/services/roadmaps";
import { InlineAlert } from "@/components/ui/inline-alert";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getRoadmapBySlug(slug);
  return data
    ? {
        title: data.roadmap.title,
        description: data.roadmap.description,
      }
    : { title: "Roadmap not found" };
}

export default async function RoadmapDetailPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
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
        <div className="shell-wide py-3 text-[11px] text-[#666]">
          <Link href="/roadmaps" className="transition-colors hover:text-white">
            Roadmaps
          </Link>
          <span className="mx-2 text-[#3d3d3d]">/</span>
          <span className="text-[#a5a5a5]">{data.roadmap.title}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[10.5px] uppercase tracking-[0.12em] text-[#6f6f6f]">
                <span>{difficultyLabel(data.roadmap.difficulty)}</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.estimatedDuration}</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.moduleCount} modules</span>
                <span aria-hidden>·</span>
                <span>{data.roadmap.topicCount} topics</span>
              </div>
              <h1 className="h1 mt-4 max-w-3xl">{data.roadmap.title}</h1>
              <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted">
                {data.roadmap.description}
              </p>
              <p className="mt-3 text-[12.5px] text-[#666]">{data.roadmap.audience}</p>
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
                  <p className="mt-2 mono text-[26px] leading-none">
                    {data.progress.percent}%
                  </p>
                </div>
                <p className="text-[11.5px] text-muted">
                  {data.progress.completed}/{data.progress.total} topics
                </p>
              </div>
              <div className="progress mt-4">
                <span style={{ width: `${Math.max(2, data.progress.percent)}%` }} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[11.5px]">
                <div>
                  <p className="text-[#666]">Estimated reading</p>
                  <p className="mt-1 text-white">{formatMinutes(data.roadmap.totalMinutes)}</p>
                </div>
                <div>
                  <p className="text-[#666]">Saved topics</p>
                  <p className="mt-1 text-white">{data.savedTopicCount}</p>
                </div>
              </div>
              {!session ? (
                <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-[#666]">
                  <Link
                    href={`/sign-in?next=/roadmaps/${data.roadmap.slug}`}
                    className="text-white underline decoration-[#555] underline-offset-4"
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
                  <a
                    key={module.id}
                    href={`#module-${module.id}`}
                    className="block border-l border-transparent py-2 pl-3 text-[12.5px] text-muted transition-colors hover:border-white hover:text-white"
                  >
                    <span className="mono mr-1.5 text-[10px] text-[#555]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {module.title}
                  </a>
                ))}
              </nav>
              <div className="mt-6 border-t border-line pt-4">
                <div className="progress">
                  <span style={{ width: `${Math.max(2, data.progress.percent)}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-[#666]">
                  {data.progress.completed} of {data.progress.total} topics complete
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-12">
            {data.modules.map((module, moduleIndex) => (
              <section key={module.id} id={`module-${module.id}`} className="scroll-mt-24">
                <div className="mb-4 border-b border-line pb-4">
                  <div className="flex items-center justify-between gap-3 text-[10.5px] uppercase tracking-[0.12em] text-[#666]">
                    <span>
                      Module {String(moduleIndex + 1).padStart(2, "0")} ·{" "}
                      {stageLabel(module.stage)}
                    </span>
                    <span className="mono">
                      {module.completed}/{module.total}
                    </span>
                  </div>
                  <h2 className="h2 mt-2.5">{module.title}</h2>
                  <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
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
                        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] ${
                          topic.completed
                            ? "border-[#314a37] bg-[#0c150e] text-[#b7d8bf]"
                            : "border-line text-[#666]"
                        }`}
                      >
                        {topic.completed ? <Check size={12} /> : topicIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/topics/${topic.slug}`}
                          className="block text-[16px] font-medium leading-snug tracking-[-0.01em] transition-colors hover:text-[#d7d7d7]"
                        >
                          {topic.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                          {topic.introduction}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-[#666]">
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
                        className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded border border-line text-[#666] transition-colors group-hover:border-[#4a4a4a] group-hover:text-white"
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
