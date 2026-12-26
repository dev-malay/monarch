"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  FileCode2,
  ListChecks,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAtlasProgress } from "./atlas-progress-provider";

export function AtlasProgressPanel() {
  const { progress, signedIn } = useAtlasProgress();
  const pathname = usePathname();
  const width =
    progress.percent > 0 ? `${Math.max(2, progress.percent)}%` : "0%";

  return (
    <section className="rounded-[10px] border border-line bg-card p-4">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
        <h2 className="eyebrow">Your progress</h2>
        <span className="mono text-xs text-muted">{progress.percent}%</span>
      </div>

      <div className="progress mt-4">
        <span style={{ width }} />
      </div>

      <div className="mt-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <FileCode2 size={12} /> Files read
          </span>
          <span
            className={cn(
              "mono",
              progress.totalFiles > 0 &&
                progress.checkedFiles === progress.totalFiles
                ? "text-accent-soft"
                : "text-muted-strong",
            )}
          >
            {progress.checkedFiles}/{progress.totalFiles}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <ListChecks size={12} /> Checkpoints correct
          </span>
          <span
            className={cn(
              "mono",
              progress.totalCheckpoints > 0 &&
                progress.correctCheckpoints === progress.totalCheckpoints
                ? "text-accent-soft"
                : "text-muted-strong",
            )}
          >
            {progress.correctCheckpoints}/{progress.totalCheckpoints}
          </span>
        </div>
      </div>

      {progress.completed ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#43549b] bg-[#202024] px-3 py-2.5 text-xs leading-relaxed text-[#a3b3ff]">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-accent" />
          <span>
            Atlas complete. Every file and checkpoint is done.
          </span>
        </div>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Check off all {progress.totalFiles} files and answer every checkpoint
          correctly to finish.
        </p>
      )}

      {!signedIn ? (
        <Link
          href={`/sign-in?next=${encodeURIComponent(pathname)}`}
          className="btn btn-sm mt-4 w-full"
        >
          <LogIn size={12} /> Sign in to save progress
        </Link>
      ) : null}
    </section>
  );
}
