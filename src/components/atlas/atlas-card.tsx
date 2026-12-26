import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCode2,
  ListChecks,
} from "lucide-react";
import type { AtlasSummary } from "@/services/atlas";
import { difficultyLabel, formatMinutes } from "@/lib/format";

export function repoLabel(resource: AtlasSummary["resource"]) {
  if (resource.githubOwner && resource.githubRepo) {
    return `${resource.githubOwner}/${resource.githubRepo}`;
  }
  return resource.source ?? resource.title;
}

export function AtlasCard({
  atlas,
  index,
}: {
  atlas: AtlasSummary;
  index?: number;
}) {
  const progress = atlas.progress;
  const stepsDone = progress
    ? progress.checkedFiles + progress.correctCheckpoints
    : 0;
  const totalSteps = progress
    ? progress.totalFiles + progress.totalCheckpoints
    : 0;

  return (
    <article className="card group flex h-full flex-col p-4">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.12em] text-muted">
        <span className="truncate">{repoLabel(atlas.resource)}</span>
        {atlas.flagship ? (
          <span className="shrink-0 text-accent-soft">Flagship</span>
        ) : atlas.featured ? (
          <span className="shrink-0 text-accent-soft">Featured</span>
        ) : typeof index === "number" ? (
          <span className="mono shrink-0">{String(index + 1).padStart(2, "0")}</span>
        ) : null}
      </div>

      <Link href={`/atlas/${atlas.slug}`} className="mt-3 block">
        <h3 className="h3 text-white transition-colors group-hover:text-muted-strong">
          {atlas.title}
        </h3>
      </Link>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
        {atlas.excerpt}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-muted">
        <span>{difficultyLabel(atlas.difficulty)}</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 size={12} /> {formatMinutes(atlas.estimatedMinutes)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FileCode2 size={12} /> {atlas.fileCount} files
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ListChecks size={12} /> {atlas.checkpointCount} checkpoints
        </span>
      </div>

      {progress ? (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
            <span>
              {progress.completed
                ? "Completed"
                : progress.started
                  ? `${stepsDone} of ${totalSteps} steps`
                  : "Not started"}
            </span>
            <span className="mono">{progress.percent}%</span>
          </div>
          <div className="progress progress-thin">
            <span
              style={{
                width:
                  progress.percent > 0
                    ? `${Math.max(2, progress.percent)}%`
                    : "0%",
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <Link
          href={`/atlas/${atlas.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-white transition-colors hover:text-muted"
        >
          Open Atlas <ArrowRight size={14} />
        </Link>
        {progress?.completed ? (
          <CheckCircle2 size={15} className="text-accent" aria-label="Completed" />
        ) : null}
      </div>
    </article>
  );
}
