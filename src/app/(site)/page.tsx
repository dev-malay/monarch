import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AtlasCard } from "@/components/atlas/atlas-card";
import { HeroMotionGraphic } from "@/components/home/hero-motion-graphic";
import { SearchInput } from "@/components/layout/search-input";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { RoadmapGroupCard } from "@/components/roadmaps/roadmap-group-card";
import { SectionHeading } from "@/components/ui/page-header";
import { ScrollToButton } from "@/components/ui/scroll-to-button";
import { arrangeRoadmapsForDisplay } from "@/config/roadmaps";
import { getSession } from "@/lib/auth/session";
import { listAtlas } from "@/services/atlas";
import { getRoadmapProgressMap } from "@/services/progress";
import { getResourceCounts } from "@/services/resources";
import { listRoadmaps } from "@/services/roadmaps";

type Progress = { completed: number; total: number; percent: number };

export default async function HomePage() {
  const [roadmaps, counts, session] = await Promise.all([
    listRoadmaps(),
    getResourceCounts(),
    getSession(),
  ]);

  const displayItems = arrangeRoadmapsForDisplay(roadmaps);
  const [progressBySlug, featuredAtlas] = await Promise.all([
    session
      ? getRoadmapProgressMap(session.user.id, roadmaps)
      : Promise.resolve(new Map<string, Progress>()),
    listAtlas({ featuredOnly: true, limit: 3 }, session?.user.id),
  ]);
  const readingHours = Math.round(
    roadmaps.reduce((sum, roadmap) => sum + roadmap.totalMinutes, 0) / 60,
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_92%_at_72%_45%,rgba(147,165,245,0.075),transparent_72%),radial-gradient(46%_74%_at_42%_52%,rgba(106,127,214,0.045),transparent_78%)]"
        />
        <div className="shell-wide py-12 md:py-16 xl:py-12">
          <div className="grid gap-10 xl:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] xl:items-stretch xl:gap-10 2xl:gap-12">
            <div className="relative z-10 xl:self-center">
              <p className="eyebrow mb-6">The AI engineering field guide</p>
              <h1 className="display max-w-[590px]">
                Learn the stack behind modern AI.{" "}
                <span className="text-muted">In the order it makes sense.</span>
              </h1>
              <p className="mt-6 max-w-[540px] text-base leading-relaxed text-muted">
                Monarch maps the road from fundamentals to production systems,
                then points you at primary sources worth your time. No hype
                cycles, no recycled listicles.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <Link href="/roadmaps" className="btn btn-primary btn-lg">
                  Browse roadmaps <ArrowRight size={15} />
                </Link>
                <ScrollToButton targetId="principles" className="btn btn-lg">
                  How it works
                </ScrollToButton>
              </div>
              <div className="mt-8 max-w-[440px]">
                <SearchInput
                  large
                  placeholder="Search topics, tools, and concepts"
                />
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
                  <span>Try</span>
                  <Link href="/search?q=agents" className="transition-colors hover:text-accent">
                    agents
                  </Link>
                  <Link href="/search?q=rag" className="transition-colors hover:text-accent">
                    RAG
                  </Link>
                  <Link href="/search?q=evaluation" className="transition-colors hover:text-accent">
                    evaluation
                  </Link>
                  <Link href="/search?q=vllm" className="transition-colors hover:text-accent">
                    vLLM
                  </Link>
                </div>
              </div>
            </div>
            <div className="min-w-0 xl:-ml-10 xl:-mr-8 xl:self-stretch 2xl:-ml-14 2xl:-mr-12">
              <HeroMotionGraphic />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="shell-wide grid grid-cols-2 divide-x divide-line md:grid-cols-4">
          {[
            { value: counts.roadmaps, label: "Learning roadmaps" },
            { value: counts.topics, label: "Structured topics" },
            { value: counts.resources, label: "Curated resources" },
            { value: readingHours, label: "Hours of structured reading" },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-5 first:pl-0 md:px-6">
              <p className="mono text-2xl tracking-tight">{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell-wide py-14 md:py-18">
        <SectionHeading
          title="Start with a roadmap"
          description={`${roadmaps.length} roadmaps grouped into ${displayItems.length} picks. Open a group to compare tracks before committing.`}
          href="/roadmaps"
          hrefLabel={`All ${roadmaps.length} roadmaps`}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {displayItems.map((item, index) =>
            item.kind === "group" ? (
              <RoadmapGroupCard
                key={`group-${item.group.slug}`}
                group={item.group}
                roadmaps={item.roadmaps}
                progressBySlug={progressBySlug}
                index={index}
              />
            ) : (
              <RoadmapCard
                key={item.roadmap.id}
                roadmap={item.roadmap}
                index={index}
                progress={progressBySlug.get(item.roadmap.slug) ?? null}
              />
            ),
          )}
        </div>
      </section>

      {featuredAtlas.length > 0 ? (
        <section className="border-t border-line">
          <div className="shell-wide py-14 md:py-18">
            <SectionHeading
              title="Repo Atlas"
              description="Guided tours through real AI codebases. Start with the architecture, read five files in order, test your model with checkpoints, then try a small build mission."
              href="/atlas"
              hrefLabel="All Atlas guides"
            />
            <div className="grid gap-3 md:grid-cols-3">
              {featuredAtlas.map((atlas, index) => (
                <AtlasCard key={atlas.id} atlas={atlas} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="principles" className="scroll-mt-16 border-t border-line">
        <div className="shell-wide grid gap-10 py-14 md:grid-cols-3 md:py-18">
          {[
            {
              number: "01",
              title: "Sequence over noise",
              body: "Topics have prerequisites, because skipping the foundations is why tutorials stop making sense at page four.",
            },
            {
              number: "02",
              title: "Primary sources, not summaries",
              body: "Every resource links to the original documentation, paper, course, repository, or video. We add context, not content farms.",
            },
            {
              number: "03",
              title: "Built for practice",
              body: "Each roadmap topic includes an exercise or project. Progress tracking exists to help you finish, not to gamify learning.",
            },
          ].map((principle) => (
            <div key={principle.number}>
              <p className="mono text-xs text-accent">{principle.number}</p>
              <h3 className="h3 mt-3">{principle.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                {principle.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="shell-wide flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="eyebrow mb-3">Free to use</p>
            <h2 className="h2 max-w-xl">
              Pick a path. Save what matters. Track what you finish.
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
              Accounts unlock bookmarks, collections, and progress. The
              curriculum stays open to everyone.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/sign-up" className="btn btn-primary btn-lg">
              Create an account
            </Link>
            <Link href="/faq" className="btn btn-lg">
              Read the FAQ
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
