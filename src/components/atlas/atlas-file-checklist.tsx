"use client";

import { Check, Circle, ExternalLink } from "lucide-react";
import type { AtlasFileItem } from "@/services/atlas";
import { cn } from "@/lib/utils";
import { useAtlasProgress } from "./atlas-progress-provider";

export function AtlasFileChecklist({ files }: { files: AtlasFileItem[] }) {
  const { checkedFileIds, toggleFile, pending } = useAtlasProgress();

  return (
    <ol className="space-y-3">
      {files.map((file, index) => {
        const checked = checkedFileIds.has(file.id);
        return (
          <li
            key={file.id}
            className={cn(
              "rounded-[10px] border bg-card p-4 transition-colors",
              checked ? "border-[#43549b]" : "border-line",
            )}
          >
            <div className="flex items-start gap-3">
              <span className="mono mt-1 w-5 shrink-0 text-xs text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                {file.githubUrl ? (
                  <a
                    href={file.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono inline-flex max-w-full items-start gap-1 break-all text-xs leading-relaxed text-accent-soft transition-colors hover:text-accent"
                  >
                    <span className="break-all">{file.path}</span>
                    <ExternalLink size={10} className="mt-0.5 shrink-0" />
                  </a>
                ) : (
                  <span className="mono break-all text-xs leading-relaxed text-accent-soft">
                    {file.path}
                  </span>
                )}
                <h3 className="mt-1.5 text-sm font-medium text-white">
                  {file.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {file.summary}
                </p>
              </div>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                aria-label={
                  checked
                    ? `Mark ${file.path} as not read`
                    : `Mark ${file.path} as read`
                }
                disabled={pending}
                onClick={() => toggleFile(file.id, !checked)}
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-md border transition-colors",
                  checked
                    ? "border-[#43549b] bg-[#2c3860] text-[#a3b3ff] hover:bg-[#43549b]"
                    : "border-line text-muted hover:border-accent-deep hover:text-accent",
                  pending && "opacity-60",
                )}
              >
                {checked ? <Check size={14} /> : <Circle size={13} />}
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
