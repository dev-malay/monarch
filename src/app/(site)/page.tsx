import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Compass,
  Layers3,
  Library,
  Route,
  Star,
} from "lucide-react";
import { ArticleCard } from "@/components/articles/article-card";
import { SearchInput } from "@/components/layout/search-input";
import { ResourceGrid } from "@/components/resources/resource-grid";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/page-header";
import { getLatestArticles, listCompanies, listFeaturedCollections } from "@/services/content";
import { getFeaturedResources, getResourceCounts, getResourcesByType } from "@/services/resources";
import { listRoadmaps } from "@/services/roadmaps";
import { companyCategoryLabel, compactNumber, formatMinutes } from "@/lib/format";

export default async function HomePage() {
  const [
    roadmaps,
    counts,
    featured,
    articles,
    collections,
    companies,
    repositories,
  ] = await Promise.all([
    listRoadmaps(),
    getResourceCounts(),
    getFeaturedResources(8),
    getLatestArticles(3),
    listFeaturedCollections(),
    listCompanies(),
    getResourcesByType("github", 4, "stars"),
  ]);

  const featuredRoadmaps = roadmaps.slice(0, 4);
  const featuredCollections = collections.slice(0, 3);
  const showcaseCompanies = companies.slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-0 h-[520px] w-[520px] rounded-full border border-white/[0.045]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-4 top-24 h-[380px] w-[380px] rounded-full border border-white/[0.035]"
        />
        <div className="shell-wide relative py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
            <div>
              <p className="eyebrow mb-6">The AI engineering field guide</p>
              <h1 className="display max-w-[790px]">
                Learn the stack behind modern AI.{" "}
                <span className="text-[#717171]">In the order it makes sense.</span>
              </h1>
              <p className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-muted">
                Monarch maps the road from fundamentals to production systems,
                then points you at primary sources worth your time. No hype
                cycles, no recycled listicles.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <Link href="/roadmaps" className="btn btn-primary btn-lg">
                  Browse roadmaps <ArrowRight size={15} />
                </Link>
                <Link href="/library" className="btn btn-lg">
                  Explore the library
                </Link>
              </div>
              <div className="mt-8 max-w-[440px]">
                <SearchInput
                  large
                  placeholder="Search topics, tools, papers, repositories"
                />
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-[#6f6f6f]">
                  <span>Try</span>
                  <Link href="/search?q=agents" className="transition-colors hover:text-white">
                    agents
                  </Link>
                  <Link href="/search?q=rag" className="transition-colors hover:text-white">
                    RAG
                  </Link>
                  <Link href="/search?q=evaluation" className="transition-colors hover:text-white">
                    evaluation
                  </Link>
                  <Link href="/search?q=vllm" className="transition-colors hover:text-white">
                    vLLM
                  </Link>
                </div>
              </div>
            </div>
            <aside className="border-l border-line pl-6">
              <p className="eyebrow mb-5">Inside the guide</p>
              <dl className="space-y-4">
                {[
                  { label: "Roadmaps", value: counts.roadmaps, icon: Route },
                  { label: "Topics", value: counts.topics, icon: Layers3 },
                  { label: "Resources", value: counts.resources, icon: Library },
                  { label: "Companies", value: counts.companies, icon: Compass },
                ].map((item) => (
                  <div key={item.label} className="flex items-baseline justify-between gap-3">
                    <dt className="flex items-center gap-2 text-[12px] text-muted">
                      <item.icon size={13} className="text-[#555]" />
                      {item.label}
                    </dt>
                    <dd className="mono text-[16px] text-white">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-[11.5px] leading-relaxed text-[#666]">
                  {formatMinutes(roadmaps.reduce((sum, roadmap) => sum + roadmap.totalMinutes, 0))}{" "}
                  of structured reading across {counts.categories} categories.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="shell-wide grid grid-cols-2 divide-x divide-line md:grid-cols-4">
          {[
            { value: counts.roadmaps, label: "Learning roadmaps" },
            { value: counts.topics, label: "Structured topics" },
            { value: counts.resources, label: "Curated resources" },
            { value: counts.github, label: "Repositories worth reading" },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-5 first:pl-0 md:px-6">
              <p className="mono text-[22px] tracking-[-0.03em]">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#6f6f6f]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell-wide py-14 md:py-18">
        <SectionHeading
          title="Start with a roadmap"
          description="Sequenced paths with prerequisites, exercises, and primary resources."
          href="/roadmaps"
          hrefLabel="All eight roadmaps"
        />
        <div className="grid gap-3 md:grid-cols-2">
          {featuredRoadmaps.map((roadmap, index) => (
            <RoadmapCard key={roadmap.id} roadmap={roadmap} index={index} />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-[#030303]">
        <div className="shell-wide py-14 md:py-18">
          <SectionHeading
            title="The library, edited"
            description="Documentation, papers, courses, repositories, and tools selected for signal."
            href="/library"
            hrefLabel="Browse everything"
          />
          {featured.length > 0 ? (
            <ResourceGrid resources={featured} priorityCount={4} />
          ) : (
            <EmptyState
              icon={<Library size={22} />}
              title="The library is being prepared"
              description="Run the seed script to load the curated resource catalog."
            />
          )}
        </div>
      </section>

      <section className="shell-wide py-14 md:py-18">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              title="Repositories worth reading"
              description="Source code is often the clearest documentation."
              href="/github"
              hrefLabel="GitHub index"
            />
            <div className="divide-y divide-line border-y border-line">
              {repositories.map((repo) => (
                <Link
                  key={repo.id}
                  href={`/github/${repo.slug}`}
                  className="group flex items-start justify-between gap-4 py-4 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="mono truncate text-[12.5px] text-[#c9c9c9] group-hover:text-white">
                      {repo.githubOwner}/{repo.githubRepo}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                      {repo.description}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[10.5px] text-[#666]">
                      {repo.githubLanguage ? <span>{repo.githubLanguage}</span> : null}
                      <span className="inline-flex items-center gap-1">
                        <Star size={10} />{" "}
                        {repo.githubStars != null
                          ? compactNumber(repo.githubStars)
                          : "See repository"}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="mt-1 shrink-0 text-[#555] transition-colors group-hover:text-white"
                  />
                </Link>
              ))}
            </div>
            <div className="mt-4">
              <Link
                href="/videos"
                className="inline-flex items-center gap-1.5 text-[12px] text-muted transition-colors hover:text-white"
              >
                <BookMarked size={13} /> Videos and long-form guides
              </Link>
            </div>
          </div>

          <div>
            <SectionHeading
              title="Field notes"
              description="Essays on building, evaluating, and operating AI systems."
              href="/blog"
              hrefLabel="All field notes"
            />
            <div className="space-y-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {featuredCollections.length > 0 ? (
        <section className="border-y border-line bg-[#030303]">
          <div className="shell-wide py-14 md:py-18">
            <SectionHeading
              title="Curated collections"
              description="Tight reading lists for a specific job to be done."
              href="/library"
              hrefLabel="More collections"
            />
            <div className="grid gap-3 md:grid-cols-3">
              {featuredCollections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/library/collections/${collection.slug}`}
                  className="card group flex h-full flex-col p-4"
                >
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-[#666]">
                    <span>Collection</span>
                    <span className="mono">{collection.count} sources</span>
                  </div>
                  <h3 className="mt-4 text-[18px] font-medium tracking-[-0.02em]">
                    {collection.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                    {collection.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[11px] text-[#666]">
                    <span>{collection.cover?.type.replaceAll("_", " ") ?? "Mixed sources"}</span>
                    <ArrowRight
                      size={13}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="shell-wide py-14 md:py-18">
        <SectionHeading
          title="The companies building the stack"
          description="A field map of model labs, infrastructure, and tooling companies."
          href="/companies"
          hrefLabel="All companies"
        />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
          {showcaseCompanies.map((company) => (
            <Link
              key={company.id}
              href={`/companies?category=${company.category}`}
              className="group flex min-h-[118px] flex-col justify-between bg-card p-3.5 transition-colors hover:bg-card-hover"
            >
              <div className="flex items-center justify-between">
                {company.logoUrl ? (
                  <Image
                    src={company.logoUrl}
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    className="h-5 w-5 rounded-sm object-contain opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0"
                  />
                ) : (
                  <span className="mono text-[11px] text-muted">
                    {company.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <ArrowUpRight size={12} className="text-[#444] group-hover:text-white" />
              </div>
              <div>
                <p className="text-[13px] font-medium">{company.name}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-[#666]">
                  {companyCategoryLabel(company.category)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line">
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
              <p className="mono text-[11px] text-[#555]">{principle.number}</p>
              <h3 className="mt-3 text-[16px] font-medium">{principle.title}</h3>
              <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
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
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">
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
