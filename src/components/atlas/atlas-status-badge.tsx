"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAtlasProgress } from "./atlas-progress-provider";

export function AtlasStatusBadge({ className }: { className?: string }) {
  const { progress } = useAtlasProgress();

  if (progress.completed) {
    return (
      <span
        className={cn("inline-flex items-center gap-1.5 text-accent-soft", className)}
      >
        <CheckCircle2 size={12} className="text-accent" /> Atlas complete
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Circle size={12} />
      {progress.started ? `${progress.percent}% complete` : "Not started"}
    </span>
  );
}
