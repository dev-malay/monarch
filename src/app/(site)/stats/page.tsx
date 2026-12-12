import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { getCategoriesWithCounts, getResourceCounts } from "@/services/resources";
import { listRoadmaps } from "@/services/roadmaps";
import { formatMinutes, typeLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Statistics",
  description:
    "Live counts of Monarch's roadmaps, topics, resources, categories, companies, and editorial content.",
};

export default async function StatsPage() {
  const [counts, roadmaps, categories] = await Promise.all([
    getResourceCounts(),
    listRoadmaps(),
    getCategoriesWithCounts(),
  ]);

  const typeRows = Object.entries(counts.byType).sort((a, b) => b[1] - a[1]);
  const totalTopicMinutes = roadmaps.reduce((sum, roadmap) => sum + roadmap.totalMinutes, 0);

  return (
    <>
      <PageHeader
        eyebrow="Statistics"
        title="The index, counted."
        description="These are live counts from the content database, not marketing numbers. We do not publish visitor counts, completion rates, salaries, or outcome claims."
      />
      <div className="shell-wide py-10 md:py-14">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line md:grid-cols-4">
          {[
            { value: counts.roadmaps, label: "Roadmaps" },
            { value: counts.topics, label: "Topics" },
            { value: counts.resources, label: "Resources" },
            { value: counts.companies, label: "Companies" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card p-5">
              <p className="mono text-[28px] leading-none tracking-[-0.03em]">
                {stat.value}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.1em] text-[#6f6f6f]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="mb-3 flex items-center gap-2 border-b border-line pb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
              <BarChart3 size={13} /> Library by format
            </h2>
            <div className="divide-y divide-line border-b border-line">
              {typeRows.map(([type, count]) => (
                <div key={type} className="flex items-center justify-between py-2.5 text-[13px]">
                  <span className="text-muted">{typeLabel(type)}</span>
                  <span className="mono text-[12px]">{count}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 border-b border-line pb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
              Curriculum
            </h2>
            <div className="divide-y divide-line border-b border-line">
              {roadmaps.map((roadmap) => (
                <Link
                  key={roadmap.id}
                  href={`/roadmaps/${roadmap.slug}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                >
                  <span className="truncate text-muted transition-colors hover:text-white">
                    {roadmap.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#666]">
                    {roadmap.topicCount} topics · {formatMinutes(roadmap.totalMinutes)}
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-[#666]">
              {formatMinutes(totalTopicMinutes)} of estimated reading across all
              paths, excluding exercises and projects.
            </p>
          </section>

          <section>
            <h2 className="mb-3 border-b border-line pb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
              Resources by category
            </h2>
            <div className="divide-y divide-line border-b border-line">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/library?category=${category.slug}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                >
                  <span className="truncate text-muted transition-colors hover:text-white">
                    {category.name}
                  </span>
                  <span className="mono text-[11px] text-[#666]">{category.count}</span>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 border-b border-line pb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#777]">
              Editorial
            </h2>
            <div className="divide-y divide-line border-b border-line">
              {[
                { label: "Articles and guides", value: counts.articles },
                { label: "Roadmap topics", value: counts.topics },
                { label: "Companies profiled", value: counts.companies },
                { label: "Categories", value: counts.categories },
                { label: "Repositories", value: counts.github },
                { label: "Videos", value: counts.videos },
                { label: "Research papers", value: counts.papers },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2.5 text-[13px]">
                  <span className="text-muted">{row.label}</span>
                  <span className="mono text-[12px]">{row.value}</span>
                </div>
              ))}
            </div>
            <Link href="/library" className="btn btn-sm mt-4">
              Browse the library <ArrowRight size={12} />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
