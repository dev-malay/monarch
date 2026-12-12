import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { getSession } from "@/lib/auth/session";
import { getRoadmapProgress, getDashboardData } from "@/services/progress";
import { listRoadmaps } from "@/services/roadmaps";

export const metadata: Metadata = {
  title: "Learning roadmaps",
  description:
    "Sequenced paths through AI engineering, from foundations to production systems, with topics, prerequisites, exercises, and projects.",
};

export default async function RoadmapsPage() {
  const [roadmaps, session] = await Promise.all([listRoadmaps(), getSession()]);
  const progressBySlug = new Map<string, { completed: number; total: number; percent: number }>();
  let signedIn = false;

  if (session) {
    signedIn = true;
    const dashboard = await getDashboardData(session.user.id);
    for (const item of dashboard.activeRoadmaps) {
      progressBySlug.set(item.slug, {
        completed: item.completed,
        total: item.total,
        percent: item.percent,
      });
    }
    // Include started roadmaps even if they fall outside the active set.
    await Promise.all(
      roadmaps
        .filter((roadmap) => !progressBySlug.has(roadmap.slug))
        .map(async (roadmap) => {
          const progress = await getRoadmapProgress(session.user.id, roadmap.id);
          if (progress.completed > 0) progressBySlug.set(roadmap.slug, progress);
        }),
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Curriculum"
        title="Roadmaps for people who build with models."
        description="Eight paths, each sequenced from first principles to production. Every topic has objectives, an exercise or project, and primary resources. Start anywhere, but respect the prerequisites."
        actions={
          <Link href="/library" className="btn">
            Browse resources <ArrowRight size={14} />
          </Link>
        }
      />
      <div className="shell-wide py-10 md:py-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12px] text-muted">
            <Compass size={14} className="text-[#555]" />
            {roadmaps.length} roadmaps ·{" "}
            {roadmaps.reduce((sum, roadmap) => sum + roadmap.topicCount, 0)} topics
          </div>
          {!signedIn ? (
            <p className="text-[12px] text-[#666]">
              <Link href="/sign-in?next=/roadmaps" className="text-white underline decoration-[#555] underline-offset-4">
                Sign in
              </Link>{" "}
              to track progress.
            </p>
          ) : null}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {roadmaps.map((roadmap, index) => (
            <RoadmapCard
              key={roadmap.id}
              roadmap={roadmap}
              index={index}
              progress={progressBySlug.get(roadmap.slug) ?? null}
            />
          ))}
        </div>

        <div className="mt-14 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
          <div>
            <p className="eyebrow mb-3">How to use a path</p>
            <p className="text-[13px] leading-relaxed text-muted">
              Read the topic introduction, work through the resources, then do
              the exercise before marking it complete. The project in each
              module is where the ideas connect.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Prerequisites</p>
            <p className="text-[13px] leading-relaxed text-muted">
              Prerequisite links are not gates. They are the minimum context
              that makes the next explanation legible. Follow them when a topic
              feels abrupt.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Not a course</p>
            <p className="text-[13px] leading-relaxed text-muted">
              Monarch does not host courses or videos. Each resource opens at
              its original source, maintained by the people who made it.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
