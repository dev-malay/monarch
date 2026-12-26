import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  Code2,
  ExternalLink,
  FileCode2,
  Layers3,
  ListChecks,
  Microscope,
  Star,
  Target,
} from "lucide-react";
import { AtlasCard, repoLabel } from "@/components/atlas/atlas-card";
import { AtlasCheckpoints } from "@/components/atlas/atlas-checkpoints";
import { AtlasFileChecklist } from "@/components/atlas/atlas-file-checklist";
import { AtlasProgressPanel } from "@/components/atlas/atlas-progress-panel";
import { AtlasProgressProvider } from "@/components/atlas/atlas-progress-provider";
import { AtlasStatusBadge } from "@/components/atlas/atlas-status-badge";
import { getSession } from "@/lib/auth/session";
import { compactNumber, difficultyLabel, formatMinutes } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { getAtlasBySlug, listAtlas } from "@/services/atlas";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getAtlasBySlug(slug);
  return data
    ? {
        title: data.atlas.title,
        description: data.atlas.excerpt,
      }
    : { title: "Atlas not found" };
}

export default async function AtlasDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const session = await getSession();
  const data = await getAtlasBySlug(slug, session?.user.id);
  if (!data) notFound();

  const related = (await listAtlas({ limit: 4 }, session?.user.id))
    .filter((atlas) => atlas.id !== data.atlas.id)
    .slice(0, 2);
  const repository = repoLabel(data.resource);
  const architectureHtml = renderMarkdown(data.atlas.architectureMarkdown);

  return (
    <AtlasProgressProvider
      key={data.atlas.id}
      signedIn={Boolean(session)}
      initialFiles={data.files.map((file) => ({
        id: file.id,
        checked: file.checked,
      }))}
      initialCheckpoints={data.checkpoints.map((checkpoint) => ({
        id: checkpoint.id,
        selectedIndex: checkpoint.selectedIndex,
        correct: checkpoint.correct,
      }))}
    >
      <div className="border-b border-line">
        <div className="shell-wide flex items-center justify-between gap-4 py-3 text-xs text-muted">
          <div className="flex min-w-0 items-center">
            <Link href="/atlas" className="transition-colors hover:text-accent">
              Repo Atlas
            </Link>
            <span className="mx-2 text-line-strong">/</span>
            <span className="truncate text-muted">{repository}</span>
          </div>
          <span className="hidden shrink-0 md:inline">
            {data.atlas.flagship ? "Flagship" : difficultyLabel(data.atlas.difficulty)}
          </span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-9 md:py-12">
          <div className="max-w-3xl">
            <p className="eyebrow mb-4 flex flex-wrap items-center gap-2">
              <Microscope size={13} /> Repo Atlas
              <span aria-hidden>·</span>
              <span className="normal-case tracking-normal text-muted">
                {repository}
              </span>
            </p>
            <h1 className="h1">{data.atlas.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {data.atlas.excerpt}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span>{difficultyLabel(data.atlas.difficulty)}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 size={12} /> {formatMinutes(data.atlas.estimatedMinutes)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCode2 size={12} /> {data.files.length} files
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ListChecks size={12} /> {data.checkpoints.length} checkpoints
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers3 size={12} /> {data.topics.length} linked topics
              </span>
              <AtlasStatusBadge />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <a
                href={data.resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
              >
                <Code2 size={15} /> Open repository <ExternalLink size={13} />
              </a>
              <Link href={`/github/${data.resource.slug}`} className="btn btn-lg">
                <BookOpen size={15} /> Repository note
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_330px]">
          <article className="min-w-0">
            <section>
              <h2 className="eyebrow mb-3 flex items-center gap-2">
                <Layers3 size={13} /> How it works
              </h2>
              <div
                className="prose-monarch border-t border-line pt-5"
                dangerouslySetInnerHTML={{ __html: architectureHtml }}
              />
            </section>

            <section className="mt-10">
              <div className="mb-4 flex items-end justify-between gap-4 border-b border-line pb-3">
                <div>
                  <p className="eyebrow flex items-center gap-2">
                    <FileCode2 size={13} /> Reading path
                  </p>
                  <h2 className="h2 mt-1.5">Read these five files in order</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Open each file at the source, read it with the note beside it,
                    then check it off to track your progress.
                  </p>
                </div>
                <span className="mono hidden shrink-0 text-xs text-muted sm:inline">
                  {String(data.files.length).padStart(2, "0")} files
                </span>
              </div>
              <AtlasFileChecklist files={data.files} />
            </section>

            <section className="mt-10">
              <div className="mb-4 border-b border-line pb-3">
                <p className="eyebrow flex items-center gap-2">
                  <ListChecks size={13} /> Checkpoints
                </p>
                <h2 className="h2 mt-1.5">Check your mental model</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Three questions about how the code behaves. Pick an answer to
                  see why it is right or wrong. You can retry until every
                  checkpoint is correct.
                </p>
              </div>
              <AtlasCheckpoints checkpoints={data.checkpoints} />
            </section>

            <section className="mt-10 rounded-[10px] border border-[#43549b] bg-card p-5 md:p-6">
              <p className="eyebrow flex items-center gap-2">
                <Target size={13} /> Build mission
              </p>
              <h2 className="h2 mt-2">{data.mission.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-strong">
                {data.mission.brief}
              </p>
              <ol className="mt-5 space-y-3 border-t border-line pt-4">
                {data.mission.steps.map((step, index) => (
                  <li key={`${index}-${step}`} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                    <span className="mono mt-0.5 w-5 shrink-0 text-xs text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-5 rounded-lg border border-line bg-black p-3.5">
                <p className="eyebrow">Deliverable</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-strong">
                  {data.mission.deliverable}
                </p>
              </div>
            </section>

            {related.length > 0 ? (
              <section className="mt-12 border-t border-line pt-8">
                <h2 className="h2 mb-4">More from Atlas</h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {related.map((atlas, index) => (
                    <AtlasCard key={atlas.id} atlas={atlas} index={index} />
                  ))}
                </div>
              </section>
            ) : null}
          </article>

          <aside className="min-w-0">
            <div className="sticky top-[84px] space-y-5">
              <AtlasProgressPanel />

              <section className="rounded-[10px] border border-line bg-card p-4">
                <p className="eyebrow">Repository</p>
                <a
                  href={data.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-start justify-between gap-2 text-sm font-medium text-white transition-colors hover:text-accent"
                >
                  <span className="break-all">{repository}</span>
                  <ExternalLink size={12} className="mt-1 shrink-0 text-muted" />
                </a>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted">
                  {data.resource.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 text-xs text-muted">
                  {data.resource.githubStars != null ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Star size={11} />{" "}
                      {compactNumber(data.resource.githubStars)} stars
                    </span>
                  ) : null}
                  {data.resource.githubLanguage ? (
                    <span>{data.resource.githubLanguage}</span>
                  ) : null}
                </div>
                <Link
                  href={`/github/${data.resource.slug}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent"
                >
                  <BookOpen size={12} /> Monarch repository note
                </Link>
              </section>

              {data.topics.length > 0 ? (
                <section>
                  <h2 className="eyebrow mb-3 flex items-center gap-2 border-b border-line pb-2">
                    <Layers3 size={13} /> Linked topics
                  </h2>
                  <div className="divide-y divide-line border-b border-line">
                    {data.topics.map((topic) => (
                      <Link
                        key={topic.id}
                        href={`/topics/${topic.slug}`}
                        className="group flex items-start justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm leading-snug text-muted-strong transition-colors group-hover:text-accent">
                            {topic.title}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {topic.roadmapTitle}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={13}
                          className="mt-1 shrink-0 text-muted transition-colors group-hover:text-accent"
                        />
                      </Link>
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted">
                    Each Atlas guide maps back to Monarch topics so you can study the
                    concept behind the code.
                  </p>
                </section>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </AtlasProgressProvider>
  );
}
