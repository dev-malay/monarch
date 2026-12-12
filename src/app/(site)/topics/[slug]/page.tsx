import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock3,
  ExternalLink,
  FolderGit2,
  Link2,
} from "lucide-react";
import { CompleteTopicButton } from "@/components/actions/complete-topic-button";
import { TopicBookmarkButton } from "@/components/actions/topic-bookmark-button";
import { getSession } from "@/lib/auth/session";
import { stageLabel, typeLabel } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { getTopicBySlug } from "@/services/roadmaps";
import { InlineAlert } from "@/components/ui/inline-alert";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTopicBySlug(slug);
  return data
    ? {
        title: data.topic.title,
        description: data.topic.introduction,
      }
    : { title: "Topic not found" };
}

export default async function TopicPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const { error } = await searchParams;
  const session = await getSession();
  const data = await getTopicBySlug(slug, session?.user.id);
  if (!data) notFound();

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide flex items-center justify-between gap-4 py-3 text-[11px] text-[#666]">
          <div className="flex min-w-0 items-center">
            <Link href="/roadmaps" className="transition-colors hover:text-white">
              Roadmaps
            </Link>
            <span className="mx-2 text-[#3d3d3d]">/</span>
            <Link
              href={`/roadmaps/${data.roadmap.slug}`}
              className="truncate transition-colors hover:text-white"
            >
              {data.roadmap.title}
            </Link>
            <span className="mx-2 text-[#3d3d3d]">/</span>
            <span className="truncate text-[#a5a5a5]">{data.topic.title}</span>
          </div>
          <span className="hidden shrink-0 md:inline">{stageLabel(data.module.stage)}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-9 md:py-12">
          <div className="max-w-3xl">
            <p className="eyebrow mb-4">
              {data.module.title} · Topic
            </p>
            <h1 className="h1">{data.topic.title}</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              {data.topic.introduction}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-[#6f6f6f]">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 size={12} /> {data.topic.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={12} /> {data.resources.length} resources
              </span>
              <span className="inline-flex items-center gap-1.5">
                {data.completed ? (
                  <>
                    <CheckCircle2 size={12} className="text-[#8cc49a]" /> Completed
                  </>
                ) : (
                  <>
                    <Circle size={12} /> Not completed
                  </>
                )}
              </span>
            </div>
            {error ? (
              <div className="mt-5 max-w-xl">
                <InlineAlert message={error} />
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <CompleteTopicButton
                topicId={data.topic.id}
                initialCompleted={data.completed}
                requireSignIn={Boolean(session)}
              />
              {session ? (
                <TopicBookmarkButton
                  topicId={data.topic.id}
                  initialBookmarked={data.saved}
                />
              ) : null}
              <Link href={`/roadmaps/${data.roadmap.slug}`} className="btn">
                <ArrowLeft size={13} /> Roadmap
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_330px]">
          <article className="min-w-0">
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
                <CheckCircle2 size={13} /> By the end, you should be able to
              </h2>
              <ul className="grid gap-2 border-y border-line py-4 sm:grid-cols-2">
                {data.topic.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2 text-[13px] leading-relaxed text-[#c2c2c2]">
                    <Check size={13} className="mt-0.5 shrink-0 text-[#6f6f6f]" />
                    {objective}
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="prose-monarch mt-9"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(data.topic.explanation) }}
            />

            {data.topic.exercise ? (
              <section className="mt-9 border border-line bg-card p-5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#878787]">
                  <ClipboardList size={14} /> Exercise
                </div>
                <p className="mt-3 text-[14px] leading-relaxed text-[#d0d0d0]">
                  {data.topic.exercise}
                </p>
              </section>
            ) : null}

            {data.topic.project ? (
              <section className="mt-3 border border-line bg-[#0d0d0d] p-5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#878787]">
                  <FolderGit2 size={14} /> Project
                </div>
                <p className="mt-3 text-[14px] leading-relaxed text-[#d0d0d0]">
                  {data.topic.project}
                </p>
              </section>
            ) : null}

            <nav className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              {data.previous ? (
                <Link href={`/topics/${data.previous.slug}`} className="card group p-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#666]">
                    <ArrowLeft size={11} /> Previous
                  </span>
                  <p className="mt-1.5 text-[13.5px] font-medium">{data.previous.title}</p>
                </Link>
              ) : (
                <span />
              )}
              {data.next ? (
                <Link
                  href={`/topics/${data.next.slug}`}
                  className="card group p-3.5 text-right"
                >
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#666]">
                    Next <ArrowRight size={11} />
                  </span>
                  <p className="mt-1.5 text-[13.5px] font-medium">{data.next.title}</p>
                </Link>
              ) : null}
            </nav>
          </article>

          <aside className="min-w-0">
            <div className="sticky top-[84px] space-y-6">
              <section>
                <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#777]">
                    Resources
                  </h2>
                  <span className="mono text-[10px] text-[#555]">
                    {String(data.resources.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="divide-y divide-line border-b border-line">
                  {data.resources.length === 0 ? (
                    <p className="py-4 text-[12px] text-muted">
                      No resources attached to this topic yet.
                    </p>
                  ) : (
                    data.resources.map((resource) => (
                      <div key={resource.id} className="group flex items-start gap-2.5 py-3">
                        <Link2 size={13} className="mt-1 shrink-0 text-[#555]" />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/library/${resource.slug}`}
                            className="line-clamp-2 text-[12.5px] leading-snug text-[#d5d5d5] transition-colors hover:text-white"
                          >
                            {resource.title}
                          </Link>
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-[#666]">
                            <span>{typeLabel(resource.type)}</span>
                            {resource.source ? <span className="truncate">{resource.source}</span> : null}
                          </div>
                        </div>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${resource.title} at source`}
                          className="mt-0.5 text-[#555] transition-colors hover:text-white"
                        >
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {data.prerequisites.length > 0 ? (
                <section>
                  <h2 className="mb-3 border-b border-line pb-2 text-[12px] font-medium uppercase tracking-[0.1em] text-[#777]">
                    Prerequisites
                  </h2>
                  <div className="space-y-2">
                    {data.prerequisites.map((prerequisite) => (
                      <Link
                        key={prerequisite.id}
                        href={`/topics/${prerequisite.slug}`}
                        className="flex items-start gap-2 text-[12px] leading-snug text-muted transition-colors hover:text-white"
                      >
                        {prerequisite.completed ? (
                          <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-[#8cc49a]" />
                        ) : (
                          <Circle size={12} className="mt-0.5 shrink-0 text-[#555]" />
                        )}
                        {prerequisite.title}
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              <section className="rounded-[10px] border border-line bg-card p-3.5">
                <p className="eyebrow">Part of</p>
                <Link
                  href={`/roadmaps/${data.roadmap.slug}`}
                  className="mt-2 block text-[13px] font-medium transition-colors hover:text-[#d0d0d0]"
                >
                  {data.roadmap.title}
                </Link>
                <p className="mt-1 text-[11px] text-[#666]">{data.module.title}</p>
              </section>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
