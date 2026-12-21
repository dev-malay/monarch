import Link from "next/link";
import { ArrowRight, Clock3, Layers3 } from "lucide-react";
import type { RoadmapSummary } from "@/services/roadmaps";
import { difficultyLabel, formatMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";

export function RoadmapCard({
  roadmap,
  progress,
  className,
  index,
  ctaLabel = "Open roadmap",
  showAudience = false,
}: {
  roadmap: RoadmapSummary;
  progress?: { completed: number; total: number; percent: number } | null;
  className?: string;
  index?: number;
  ctaLabel?: string;
  showAudience?: boolean;
}) {
  return (
    <article
      className={cn(
        "card group relative flex h-full flex-col overflow-hidden",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 pb-3 pt-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
          <span>{difficultyLabel(roadmap.difficulty)}</span>
          <span aria-hidden>·</span>
          <span>{roadmap.estimatedDuration}</span>
        </div>
        {typeof index === "number" ? (
          <span className="mono text-xs text-accent">
            {String(index + 1).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <Link href={`/roadmaps/${roadmap.slug}`}>
          <h2 className="h2">{roadmap.title}</h2>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {roadmap.description}
        </p>
        {showAudience ? (
          <p className="mt-3 border-l border-line pl-3 text-sm leading-relaxed text-muted">
            <span className="text-white">Who it is for: </span>
            {roadmap.audience}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Layers3 size={12} /> {roadmap.moduleCount} modules
          </span>
          <span>{roadmap.topicCount} topics</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={12} /> {formatMinutes(roadmap.totalMinutes)}
          </span>
        </div>
        {progress ? (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
              <span>
                {progress.completed} of {progress.total} complete
              </span>
              <span className="mono">{progress.percent}%</span>
            </div>
            <div className="progress">
              <span style={{ width: `${Math.max(2, progress.percent)}%` }} />
            </div>
          </div>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Link
            href={`/roadmaps/${roadmap.slug}`}
            className="inline-flex items-center gap-1.5 text-sm text-white transition-colors hover:text-muted"
          >
            {ctaLabel} <ArrowRight size={14} />
          </Link>
          <span className="text-xs text-muted">Complete curriculum</span>
        </div>
      </div>
    </article>
  );
}
