import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, Layers3 } from "lucide-react";
import type { RoadmapGroup } from "@/config/roadmaps";
import type { RoadmapSummary } from "@/services/roadmaps";
import { difficultyLabel, formatMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";

type Progress = { completed: number; total: number; percent: number };

const difficultyOrder = ["beginner", "intermediate", "advanced"] as const;

function difficultyRange(roadmaps: RoadmapSummary[]) {
  const present = new Set(roadmaps.map((roadmap) => roadmap.difficulty));
  const labels = difficultyOrder
    .filter((level) => present.has(level))
    .map((level) => difficultyLabel(level));
  if (labels.length <= 1) return labels[0] ?? "";
  return `${labels[0]} – ${labels[labels.length - 1]}`;
}

export function RoadmapGroupCard({
  group,
  roadmaps,
  progressBySlug,
  className,
  index,
}: {
  group: RoadmapGroup;
  roadmaps: RoadmapSummary[];
  progressBySlug?: Map<string, Progress>;
  className?: string;
  index?: number;
}) {
  const moduleCount = roadmaps.reduce((sum, roadmap) => sum + roadmap.moduleCount, 0);
  const topicCount = roadmaps.reduce((sum, roadmap) => sum + roadmap.topicCount, 0);
  const totalMinutes = roadmaps.reduce((sum, roadmap) => sum + roadmap.totalMinutes, 0);
  const trackLabel = roadmaps.length === 1 ? "1 track" : `${roadmaps.length} tracks`;

  return (
    <article
      className={cn(
        "card flex h-full flex-col overflow-hidden",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
          <span>{trackLabel}</span>
          <span aria-hidden>·</span>
          <span>{difficultyRange(roadmaps)}</span>
        </div>
        {typeof index === "number" ? (
          <span className="mono text-xs text-accent">
            {String(index + 1).padStart(2, "0")}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <h2 className="h2">
          <Link
            href={`/roadmaps/${group.slug}`}
            className="transition-colors hover:text-muted-strong"
          >
            {group.title}
          </Link>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {group.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Layers3 size={12} /> {moduleCount} modules
          </span>
          <span>{topicCount} topics</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={12} /> {formatMinutes(totalMinutes)}
          </span>
        </div>

        <div className="mt-4 divide-y divide-line border-y border-line">
          {roadmaps.map((roadmap) => {
            const progress = progressBySlug?.get(roadmap.slug);
            return (
              <Link
                key={roadmap.id}
                href={`/roadmaps/${roadmap.slug}`}
                className="group/track flex items-center justify-between gap-3 py-3 transition-colors"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-white transition-colors group-hover/track:text-muted-strong">
                    {roadmap.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {difficultyLabel(roadmap.difficulty)} · {roadmap.topicCount} topics
                    {" · "}
                    {formatMinutes(roadmap.totalMinutes)}
                    {progress && progress.completed > 0
                      ? ` · ${progress.percent}% complete`
                      : ""}
                  </span>
                  {progress && progress.completed > 0 ? (
                    <span className="progress progress-thin mt-2 block">
                      <span
                        style={{ width: `${Math.max(2, progress.percent)}%` }}
                      />
                    </span>
                  ) : null}
                </span>
                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-muted transition-colors group-hover/track:text-accent"
                />
              </Link>
            );
          })}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Link
            href={`/roadmaps/${group.slug}`}
            className="inline-flex items-center gap-1.5 text-sm text-white transition-colors hover:text-muted"
          >
            Compare tracks <ArrowRight size={14} />
          </Link>
          <span className="text-xs text-muted">Choose one track</span>
        </div>
      </div>
    </article>
  );
}
