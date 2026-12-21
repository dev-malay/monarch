import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { RoadmapGroupCard } from "@/components/roadmaps/roadmap-group-card";
import { arrangeRoadmapsForDisplay } from "@/config/roadmaps";
import { getSession } from "@/lib/auth/session";
import { getRoadmapProgressMap } from "@/services/progress";
import { listRoadmaps } from "@/services/roadmaps";

export const metadata: Metadata = {
  title: "Learning roadmaps",
  description:
    "Structured paths through AI engineering, grouped so you can compare related tracks before choosing one. Topics include prerequisites, exercises, projects, and primary resources.",
};

export default async function RoadmapsPage() {
  const [roadmaps, session] = await Promise.all([listRoadmaps(), getSession()]);
  const displayItems = arrangeRoadmapsForDisplay(roadmaps);
  const topicCount = roadmaps.reduce((sum, roadmap) => sum + roadmap.topicCount, 0);
  const progressBySlug = session
    ? await getRoadmapProgressMap(session.user.id, roadmaps)
    : new Map<string, { completed: number; total: number; percent: number }>();
  const signedIn = Boolean(session);

  return (
    <>
      <PageHeader
        eyebrow="Curriculum"
        title="Roadmaps for people who build with models."
        description={`${roadmaps.length} roadmaps organized into ${displayItems.length} picks. Some picks bundle two related tracks so you can compare them before choosing. Every topic has objectives, an exercise or project, and primary resources. Start anywhere, but respect the prerequisites.`}
        actions={
          <Link href="/library" className="btn">
            Browse resources <ArrowRight size={14} />
          </Link>
        }
      />
      <div className="shell-wide py-10 md:py-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <Compass size={14} className="text-muted" />
            {roadmaps.length} roadmaps · {displayItems.length} picks · {topicCount} topics
          </div>
          {!signedIn ? (
            <p className="text-sm text-muted">
              <Link
                href="/sign-in?next=/roadmaps"
                className="text-white underline decoration-accent-mid underline-offset-4"
              >
                Sign in
              </Link>{" "}
              to track progress.
            </p>
          ) : null}
        </div>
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

        <div className="mt-14 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
          <div>
            <p className="eyebrow mb-3">How to use a path</p>
            <p className="text-sm leading-relaxed text-muted">
              Read the topic introduction, work through the resources, then do
              the exercise before marking it complete. The project in each
              module is where the ideas connect.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Prerequisites</p>
            <p className="text-sm leading-relaxed text-muted">
              Prerequisite links are not gates. They are the minimum context
              that makes the next explanation legible. Follow them when a topic
              feels abrupt.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Not a course</p>
            <p className="text-sm leading-relaxed text-muted">
              Monarch does not host courses or videos. Each resource opens at
              its original source, maintained by the people who made it.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
