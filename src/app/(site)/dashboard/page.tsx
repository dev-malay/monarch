import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  BookMarked,
  CheckCircle2,
  Compass,
  FolderOpen,
  Flame,
  Layers3,
  Library,
  Route,
} from "lucide-react";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { formatDate, relativeTime } from "@/lib/format";
import { getDashboardData } from "@/services/progress";
import { listRoadmaps } from "@/services/roadmaps";

const ACTIVITY_BAR_CLASSES = [
  "bg-[#2c3860]",
  "bg-[#43549b]",
  "bg-[#6a7fd6]",
  "bg-[#a3b3ff]",
] as const;

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Monarch progress, saved resources, and next topics.",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/dashboard");

  const [data, roadmaps] = await Promise.all([
    getDashboardData(session.user.id),
    listRoadmaps(),
  ]);

  const activeSlugs = new Set(data.activeRoadmaps.map((roadmap) => roadmap.slug));
  const suggestions = roadmaps
    .filter((roadmap) => !activeSlugs.has(roadmap.slug))
    .slice(0, 3);
  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there";
  const maxActivity = Math.max(1, ...data.activity.map((day) => day.count));

  const stats = [
    {
      label: "Topics complete",
      value: data.stats.completedTopics,
      href: "/roadmaps",
      icon: CheckCircle2,
    },
    {
      label: "Roadmaps started",
      value: data.stats.startedRoadmaps,
      href: "/roadmaps",
      icon: Route,
    },
    {
      label: "Saved resources",
      value: data.stats.bookmarks,
      href: "/bookmarks",
      icon: Bookmark,
    },
    {
      label: "Saved topics",
      value: data.stats.topicBookmarks,
      href: "/bookmarks/topics",
      icon: BookMarked,
    },
    {
      label: "Collections",
      value: data.stats.collections,
      href: "/collections",
      icon: FolderOpen,
    },
    {
      label: "Day streak",
      value: data.streak,
      href: "/dashboard",
      icon: Flame,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title={`Welcome back, ${firstName}.`}
        description="Progress, saved sources, and the next unfinished topic across every roadmap you have started."
        actions={
          <Link href="/roadmaps" className="btn">
            <Compass size={14} /> Explore roadmaps
          </Link>
        }
      />

      <div className="shell-wide py-10 md:py-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group bg-card px-4 py-4 transition-colors hover:bg-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="eyebrow">{stat.label}</span>
                  <Icon size={13} className="text-muted transition-colors group-hover:text-accent" />
                </div>
                <p className="mt-3 text-3xl font-medium leading-none tracking-tight">
                  {stat.value}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
          <div>
            <SectionHeading
              title="Continue learning"
              description="Your active roadmaps, ordered by last activity."
              href="/roadmaps"
              hrefLabel="All roadmaps"
            />
            {data.activeRoadmaps.length === 0 ? (
              <EmptyState
                icon={<Route size={24} />}
                title="No roadmap started yet"
                description="Open a roadmap, read the first topic, and mark it complete. Your dashboard will pick up from there."
                action={
                  <Link href="/roadmaps" className="btn btn-primary">
                    Choose a roadmap <ArrowRight size={14} />
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {data.activeRoadmaps.map((roadmap) => {
                  const next = roadmap.continueTopic ?? roadmap.lastTopic;
                  return (
                    <article key={roadmap.id} className="card p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/roadmaps/${roadmap.slug}`}
                            className="text-base font-medium hover:text-muted"
                          >
                            {roadmap.title}
                          </Link>
                          <p className="mt-1 text-xs text-muted">
                            {roadmap.completed} of {roadmap.total} topics complete ·
                            last activity {relativeTime(roadmap.lastActivity)}
                          </p>
                        </div>
                        <span className="mono text-xs text-muted">
                          {roadmap.percent}%
                        </span>
                      </div>
                      <div className="progress mt-3">
                        <span style={{ width: `${Math.max(2, roadmap.percent)}%` }} />
                      </div>
                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                        {next ? (
                          <Link
                            href={`/topics/${next.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm text-white hover:text-muted"
                          >
                            {roadmap.completed === 0 ? "Start with" : "Continue with"}{" "}
                            <span className="text-muted">{next.title}</span>
                            <ArrowRight size={12} />
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                            <CheckCircle2 size={13} /> Roadmap complete
                          </span>
                        )}
                        <Link
                          href={`/roadmaps/${roadmap.slug}`}
                          className="text-xs text-muted transition-colors hover:text-accent"
                        >
                          Open path
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card p-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="h3">Last seven days</h2>
                <span className="mono text-xs text-muted">{data.streak} day streak</span>
              </div>
              <div className="mt-4 flex h-28 items-end gap-2">
                {data.activity.map((day) => {
                  const level =
                    day.count === 0
                      ? 1
                      : Math.min(4, Math.ceil((day.count / maxActivity) * 4));
                  const barClass =
                    ACTIVITY_BAR_CLASSES[level - 1] ?? ACTIVITY_BAR_CLASSES[0];
                  return (
                    <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
                      <div className="relative flex h-20 w-full items-end rounded-sm bg-[#202024]">
                        <div
                          className={`w-full rounded-sm ${barClass}`}
                          style={{
                            height: `${day.count === 0 ? 4 : Math.max(10, (day.count / maxActivity) * 100)}%`,
                          }}
                          title={`${day.count} topic${day.count === 1 ? "" : "s"} completed`}
                        />
                      </div>
                      <span className="text-xs uppercase tracking-[0.12em] text-muted">
                        {day.label.slice(0, 2)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                A streak counts consecutive days with at least one completed topic.
              </p>
            </div>

            <div className="card p-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="h3">Recently completed</h2>
                <Link href="/bookmarks" className="text-xs text-muted hover:text-accent">
                  Saved
                </Link>
              </div>
              {data.recentCompleted.length === 0 ? (
                <p className="pt-4 text-sm leading-relaxed text-muted">
                  Nothing completed yet. Mark your first topic done and it will
                  appear here.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.recentCompleted.map((item) => (
                    <li key={`${item.slug}-${item.completedAt.toISOString()}`} className="py-2.5">
                      <Link href={`/topics/${item.slug}`} className="group block">
                        <p className="truncate text-sm group-hover:text-muted">
                          {item.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                          <span className="truncate">{item.roadmapTitle}</span>
                          <span aria-hidden>·</span>
                          <span className="shrink-0">{formatDate(item.completedAt)}</span>
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>

        {suggestions.length > 0 ? (
          <section className="mt-12">
            <SectionHeading
              title="Paths you have not started"
              description="Pick a second direction when you want range."
            />
            <div className="grid gap-3 md:grid-cols-3">
              {suggestions.map((roadmap, index) => (
                <RoadmapCard key={roadmap.id} roadmap={roadmap} index={index} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted">
          <span className="inline-flex items-center gap-2">
            <Layers3 size={13} className="text-muted" />
            {data.stats.availableRoadmaps} published roadmaps
          </span>
          <Link href="/library" className="inline-flex items-center gap-1.5 hover:text-accent">
            <Library size={13} /> Browse the resource library <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </>
  );
}
