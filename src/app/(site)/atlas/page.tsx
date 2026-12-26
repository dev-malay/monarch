import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Code2,
  ExternalLink,
  FileCode2,
  ListChecks,
  Microscope,
  Star,
} from "lucide-react";
import { AtlasCard, repoLabel } from "@/components/atlas/atlas-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { compactNumber, difficultyLabel, formatMinutes } from "@/lib/format";
import { listAtlas } from "@/services/atlas";

export const metadata: Metadata = {
  title: "Repo Atlas",
  description:
    "Guided tours through real AI codebases: plain-English architecture, five key files read in order, checkpoint questions, linked Monarch topics, and a small build mission.",
};

export default async function AtlasPage() {
  const session = await getSession();
  const atlas = await listAtlas({}, session?.user.id);
  const flagship = atlas.find((atlas) => atlas.flagship) ?? atlas[0] ?? null;
  const rest = flagship
    ? atlas.filter((atlas) => atlas.id !== flagship.id)
    : [];

  return (
    <>
      <PageHeader
        eyebrow="Repo Atlas"
        title="Read the code behind the systems."
        description="Plain-English tours through production AI codebases. See how the pieces fit, read five files in order, test your model with checkpoints, and try a small build mission."
        actions={
          <div className="flex items-center gap-2 text-xs text-muted">
            <Microscope size={14} /> {atlas.length} Atlas guides
          </div>
        }
      />

      {flagship ? (
        <section className="border-b border-line">
          <div className="shell-wide py-10 md:py-12">
            <div className="overflow-hidden rounded-[10px] border border-line bg-card">
              <div className="grid gap-8 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_310px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
                    <span className="text-accent-soft">Flagship Atlas</span>
                    {flagship.flagship ? (
                      <>
                        <span aria-hidden>·</span>
                        <span className="truncate">{repoLabel(flagship.resource)}</span>
                      </>
                    ) : null}
                  </div>
                  <h2 className="display mt-4 max-w-2xl text-white">
                    {flagship.title}
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
                    {flagship.excerpt}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                    <span>{difficultyLabel(flagship.difficulty)}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={12} /> {formatMinutes(flagship.estimatedMinutes)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileCode2 size={12} /> {flagship.fileCount} files in order
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ListChecks size={12} /> {flagship.checkpointCount} checkpoints
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen size={12} /> {flagship.topicCount} linked topics
                    </span>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/atlas/${flagship.slug}`}
                      className="btn btn-primary btn-lg"
                    >
                      Open the Atlas <ArrowRight size={15} />
                    </Link>
                    <a
                      href={flagship.resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-lg"
                    >
                      <Code2 size={15} /> Open repository <ExternalLink size={13} />
                    </a>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="rounded-[10px] border border-line bg-black p-4">
                    <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                      <p className="eyebrow">Inside the tour</p>
                      {flagship.progress?.completed ? (
                        <CheckCircle2 size={14} className="text-accent" />
                      ) : (
                        <span className="mono text-xs text-muted">
                          {flagship.progress?.percent ?? 0}%
                        </span>
                      )}
                    </div>
                    <ul className="mt-4 space-y-3 text-sm">
                      <li className="flex items-start gap-2.5">
                        <BookOpen size={14} className="mt-0.5 shrink-0 text-muted" />
                        <span>
                          <span className="block text-muted-strong">
                            Architecture first
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                            The whole pipeline in plain English before any code.
                          </span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <FileCode2 size={14} className="mt-0.5 shrink-0 text-muted" />
                        <span>
                          <span className="block text-muted-strong">
                            Five ordered files
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                            Each file builds on the last, with notes on what to notice.
                          </span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <ListChecks size={14} className="mt-0.5 shrink-0 text-muted" />
                        <span>
                          <span className="block text-muted-strong">
                            Three checkpoints
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                            Confirm you can explain the mechanics, not just name them.
                          </span>
                        </span>
                      </li>
                    </ul>
                    {flagship.progress ? (
                      <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                          <span>
                            {flagship.progress.completed
                              ? "Completed"
                              : flagship.progress.started
                                ? `${flagship.progress.percent}% complete`
                                : "Not started"}
                          </span>
                          <span className="mono">
                            {flagship.progress.checkedFiles +
                              flagship.progress.correctCheckpoints}
                            /
                            {flagship.progress.totalFiles +
                              flagship.progress.totalCheckpoints}{" "}
                            steps
                          </span>
                        </div>
                        <div className="progress progress-thin">
                          <span
                            style={{
                              width:
                                flagship.progress.percent > 0
                                  ? `${Math.max(2, flagship.progress.percent)}%`
                                  : "0%",
                            }}
                          />
                        </div>
                      </div>
                    ) : null}
                    {flagship.resource.githubStars != null ||
                    flagship.resource.githubLanguage ? (
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-muted">
                        {flagship.resource.githubStars != null ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Star size={11} />{" "}
                            {compactNumber(flagship.resource.githubStars)} stars
                          </span>
                        ) : null}
                        {flagship.resource.githubLanguage ? (
                          <span>{flagship.resource.githubLanguage}</span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <div className="shell-wide py-12 md:py-14">
        {atlas.length === 0 ? (
          <EmptyState
            icon={<Microscope size={22} />}
            title="No Atlas guides published yet"
            description="Curated codebase tours will appear here once they are published."
            action={
              <Link href="/github" className="btn">
                Browse GitHub repositories
              </Link>
            }
          />
        ) : (
          <section>
            <SectionHeading
              title={flagship ? "More from Atlas" : "All Atlas guides"}
              description={
                rest.length > 0
                  ? `${rest.length} more guided reads through production AI codebases.`
                  : "More guided reads through production AI codebases."
              }
              href="/github"
              hrefLabel="Browse repositories"
            />
            {rest.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {rest.map((atlas, index) => (
                  <AtlasCard key={atlas.id} atlas={atlas} index={index} />
                ))}
              </div>
            ) : null}
          </section>
        )}
      </div>

      <section className="border-t border-line">
        <div className="shell-wide py-12 md:py-14">
          <div className="grid gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-4">
            {[
              {
                number: "01",
                title: "See the architecture",
                body: "A plain-English map of the moving parts before you open a file.",
              },
              {
                number: "02",
                title: "Read five files",
                body: "The reading path is ordered so each file builds on the last.",
              },
              {
                number: "03",
                title: "Check your model",
                body: "Three checkpoint questions confirm you understood the mechanics.",
              },
              {
                number: "04",
                title: "Build something small",
                body: "A focused mission turns what you read into something you can run.",
              },
            ].map((item) => (
              <div key={item.number} className="bg-card p-4">
                <p className="mono text-xs text-accent">{item.number}</p>
                <h2 className="mt-2 text-sm font-medium text-white">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
