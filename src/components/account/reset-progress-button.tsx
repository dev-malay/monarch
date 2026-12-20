"use client";

import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { resetTopicProgressAction } from "@/actions/progress";

export function ResetProgressButton() {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function reset() {
    startTransition(async () => {
      const result = await resetTopicProgressAction();
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message ?? "Topic progress cleared.");
      setConfirming(false);
      router.refresh();
    });
  }

  if (!confirming) {
    return (
      <button type="button" className="btn btn-sm text-[#c98a8a]" onClick={() => setConfirming(true)}>
        <RotateCcw size={13} /> Clear topic progress
      </button>
    );
  }

  return (
    <div className="rounded-lg border border-[#3a2525] bg-[#100b0b] p-3">
      <p className="text-sm leading-relaxed text-[#c9a5a5]">
        This removes every completed-topic record and resets your streaks. Your
        bookmarks and collections are untouched.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="btn btn-sm bg-[#2a1414] text-[#e0b4b4]"
          onClick={reset}
          disabled={pending}
        >
          {pending ? "Clearing…" : "Clear progress"}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => setConfirming(false)}
          disabled={pending}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
