"use client";

import { Check, CheckCircle2, X } from "lucide-react";
import type { AtlasCheckpointItem } from "@/services/atlas";
import { cn } from "@/lib/utils";
import { useAtlasProgress } from "./atlas-progress-provider";

export function AtlasCheckpoints({
  checkpoints,
}: {
  checkpoints: AtlasCheckpointItem[];
}) {
  const { answers, answerCheckpoint, pending } = useAtlasProgress();

  return (
    <div className="space-y-4">
      {checkpoints.map((checkpoint, index) => {
        const answer = answers[checkpoint.id];
        return (
          <article
            key={checkpoint.id}
            className="rounded-[10px] border border-line bg-card p-4 md:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">Checkpoint {String(index + 1).padStart(2, "0")}</p>
              {answer ? (
                answer.correct ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-accent-soft">
                    <CheckCircle2 size={12} /> Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#e7a5a5]">
                    <X size={12} /> Try again
                  </span>
                )
              ) : null}
            </div>
            <h3 className="mt-2 text-base font-medium leading-relaxed text-white">
              {checkpoint.prompt}
            </h3>
            <div className="mt-4 space-y-2">
              {checkpoint.options.map((option, optionIndex) => {
                const selected = answer?.selectedIndex === optionIndex;
                const isCorrect = selected && answer?.correct === true;
                const isWrong = selected && answer?.correct === false;
                return (
                  <button
                    key={`${checkpoint.id}-${optionIndex}`}
                    type="button"
                    aria-pressed={selected}
                    disabled={pending}
                    onClick={() =>
                      answerCheckpoint(
                        checkpoint.id,
                        optionIndex,
                        optionIndex === checkpoint.correctIndex,
                      )
                    }
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm leading-relaxed transition-colors",
                      isCorrect
                        ? "border-[#43549b] bg-[#202024] text-[#a3b3ff]"
                        : isWrong
                          ? "border-[#4a2424] bg-[#150b0b] text-[#e7a5a5]"
                          : "border-line text-muted-strong hover:border-accent-deep hover:bg-[#202024] hover:text-white",
                      pending && "opacity-70",
                    )}
                  >
                    <span className="mono mt-0.5 w-4 shrink-0 text-xs opacity-70">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span className="min-w-0 flex-1">{option}</span>
                    {isCorrect ? (
                      <Check size={14} className="mt-1 shrink-0" />
                    ) : isWrong ? (
                      <X size={14} className="mt-1 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {answer ? (
              <div
                role="status"
                className={cn(
                  "mt-3.5 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm leading-relaxed",
                  answer.correct
                    ? "border-[#2c3860] bg-[#111113] text-[#a3b3ff]"
                    : "border-[#4a2424] bg-[#150b0b] text-[#e7a5a5]",
                )}
              >
                {answer.correct ? (
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-accent" />
                ) : (
                  <X size={15} className="mt-0.5 shrink-0" />
                )}
                <span>
                  <strong className="font-medium">
                    {answer.correct ? "Correct." : "Not quite."}
                  </strong>{" "}
                  {checkpoint.explanation}
                  {!answer.correct ? " Pick another option to try again." : ""}
                </span>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
